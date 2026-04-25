import re

with open('client/src/pages/onboarding.tsx', 'r') as f:
    code = f.read()

# Fix canProceed
code = code.replace(
    "if (step === 5 && !state.profile.bodyType) return false;",
    "if (step === 4 && !state.profile.bodyType) return false;"
)

# Fix BMI visibility
code = code.replace(
    "{state.profile.height && state.profile.weight && state.profile.height.ft > 0 && state.profile.weight.value > 0 && (",
    "{state.profile.height && state.profile.weight && (state.profile.height.ft > 0 || state.profile.height.cm > 0) && state.profile.weight.value > 0 && ("
)

# Shift steps 6 to 12 back by 1 (to 5 to 11)
for i in range(6, 13):
    code = code.replace(f"{{step === {i} && (", f"{{step === {i-1} && (")

with open('client/src/pages/onboarding.tsx', 'w') as f:
    f.write(code)

print("Onboarding steps fixed!")
