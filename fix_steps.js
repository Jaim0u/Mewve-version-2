const fs = require('fs');
let code = fs.readFileSync('client/src/pages/onboarding.tsx', 'utf8');

// Fix canProceed
code = code.replace(
  `if (step === 5 && !state.profile.bodyType) return false;`,
  `if (step === 4 && !state.profile.bodyType) return false;`
);

// Fix BMI visibility
code = code.replace(
  `{state.profile.height && state.profile.weight && state.profile.height.ft > 0 && state.profile.weight.value > 0 && (`,
  `{state.profile.height && state.profile.weight && (state.profile.height.ft > 0 || state.profile.height.cm > 0) && state.profile.weight.value > 0 && (`
);

// Shift steps
code = code.replace(/\{step === 6 && \(/g, '{step === 5 && (');
code = code.replace(/\{step === 7 && \(/g, '{step === 6 && (');
code = code.replace(/\{step === 8 && \(/g, '{step === 7 && (');
code = code.replace(/\{step === 9 && \(/g, '{step === 8 && (');
code = code.replace(/\{step === 10 && \(/g, '{step === 9 && (');
code = code.replace(/\{step === 11 && \(/g, '{step === 10 && (');
code = code.replace(/\{step === 12 && \(/g, '{step === 11 && (');

fs.writeFileSync('client/src/pages/onboarding.tsx', code);
console.log("Onboarding steps fixed!");
