import fs from 'fs';
import path from 'path';

export function getCurrentStepContent(instructionPath, stepNumber) {
  const content = fs.readFileSync(instructionPath, 'utf-8');
  const allSteps = [...content.matchAll(/###\s*Step\s*(\d+)[\s:]*/g)];
  
  for (let i = 0; i < allSteps.length; i++) {
    if (parseInt(allSteps[i][1]) === stepNumber) {
      const start = allSteps[i].index;
      const end = (i + 1 < allSteps.length) ? allSteps[i + 1].index : content.length;
      return content.slice(start, end).trim();
    }
  }
  
  return null;
}

export function parseAllSteps(instructionPath) {
  const content = fs.readFileSync(instructionPath, 'utf-8');
  const allSteps = [...content.matchAll(/###\s*Step\s*(\d+)[\s:]*(.+)/g)];
  
  const steps = [];
  for (let i = 0; i < allSteps.length; i++) {
    const number = parseInt(allSteps[i][1]);
    const title = allSteps[i][2].trim();
    const start = allSteps[i].index;
    const end = (i + 1 < allSteps.length) ? allSteps[i + 1].index : content.length;
    const stepContent = content.slice(start, end).trim();
    
    steps.push({ number, title, content: stepContent });
  }
  
  return steps;
}

export function validateStep(stepContent, projectPath) {
  const validationMatch = stepContent.match(/\*\*Validation:\*\*[\s\S]*?(?=\n### |\n## |$)/);

  if (!validationMatch) {
    return { passed: false, checks: [], reason: 'No validation criteria found in this step.' };
  }

  const validationText = validationMatch[0];
  const checks = [];
  let allPassed = true;

  // ── File / Directory existence checks ──
  const filePattern = /`([^`]+)`/g;
  let m;
  while ((m = filePattern.exec(validationText)) !== null) {
    const item = m[1].trim();

    if (item.startsWith('npm ') || item.includes('&&') || item.includes('||')) continue;
    if (item.includes(' ')) continue;

    // Directory check
    if (item.endsWith('/')) {
      const dirPath = path.join(projectPath, item);
      const exists = fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory();
      checks.push({ type: 'directory', target: item, exists });
      if (!exists) allPassed = false;
      continue;
    }

    // File check
    const exactPath = path.join(projectPath, item);
    let exists = fs.existsSync(exactPath);

    // Fallback: if `src/index.html` isn't found, search for `index.html` anywhere
    if (!exists && item.includes('/')) {
      const basename = path.basename(item);
      exists = findFileByName(projectPath, basename);
    }

    checks.push({ type: 'file', target: item, exists });
    if (!exists) allPassed = false;
  }

  // ── "is used" checks ──
  const usedPattern = /`([^`]+)`\s+is\s+used/g;
  while ((m = usedPattern.exec(validationText)) !== null) {
    const term = m[1];
    const found = searchInProject(projectPath, term);
    checks.push({ type: 'usage', target: term, exists: found });
    if (!found) allPassed = false;
  }

  const failed = checks.filter(c => !c.exists);

  return {
    passed: allPassed,
    checks,
    reason: allPassed
      ? 'All validation criteria met.'
      : `Missing: ${failed.map(f => `${f.type}:${f.target}`).join(', ')}`
  };
}

export function validateAllSteps(steps, projectPath) {
  return steps.map(step => ({
    number: step.number,
    title: step.title,
    ...validateStep(step.content, projectPath)
  }));
}

function findFileByName(dir, filename, exclude = ['node_modules', '.jibun', '.git']) {
  try {
    const list = fs.readdirSync(dir);
    for (const file of list) {
      if (exclude.includes(file)) continue;
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        const found = findFileByName(fullPath, filename, exclude);
        if (found) return true;
      } else if (file === filename) {
        return true;
      }
    }
  } catch { /* ignore permission errors */ }
  return false;
}

function searchInProject(projectPath, term) {
  try {
    const files = getAllFiles(projectPath, ['node_modules', '.jibun', '.git']);
    for (const file of files) {
      if (/\.(js|html|css|json|md|ts|jsx|tsx)$/.test(file)) {
        const content = fs.readFileSync(file, 'utf-8');
        if (content.includes(term)) return true;
      }
    }
  } catch { /* ignore */ }
  return false;
}

function getAllFiles(dir, exclude) {
  let results = [];
  try {
    const list = fs.readdirSync(dir);
    for (const file of list) {
      if (exclude.includes(file)) continue;
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        results = results.concat(getAllFiles(fullPath, exclude));
      } else {
        results.push(fullPath);
      }
    }
  } catch { /* ignore */ }
  return results;
}