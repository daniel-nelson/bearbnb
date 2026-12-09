export const PASSWORD = 'password123'

// Both start from the auth page the browser is already on

export async function submitSignUpForm(email: string) {
  await fillIn('#name', 'Maple Bear')
  await fillIn('#email', email)
  await fillIn('#password', PASSWORD)
  await expect(page).toCheck('I agree to the BearBnB terms of service')
  await expect(page).toClickSelector('[data-testid="auth-submit"]')
}

export async function submitSignInForm(email: string) {
  await expect(page).toClickButton('Returning')
  await fillIn('#email', email)
  await fillIn('#password', PASSWORD)
  await expect(page).toClickSelector('[data-testid="auth-submit"]')
}
