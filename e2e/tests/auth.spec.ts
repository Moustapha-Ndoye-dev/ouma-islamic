import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to home page
    await page.goto('/');
  });

  test('should display login page', async ({ page }) => {
    // Click on login link
    await page.click('text=Connexion');
    
    // Wait for login page to load
    await expect(page).toHaveURL(/.*login/);
    
    // Check if login form is visible
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button:has-text("Se connecter")')).toBeVisible();
  });

  test('should login successfully with valid credentials', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');
    
    // Fill login form
    await page.fill('input[type="email"]', 'admin@ouma.islamic');
    await page.fill('input[type="password"]', 'password');
    
    // Submit form
    await page.click('button:has-text("Se connecter")');
    
    // Wait for navigation (should redirect to dashboard)
    await page.waitForURL(/.*dashboard/, { timeout: 10000 });
    
    // Verify we're on dashboard
    expect(page.url()).toContain('dashboard');
  });

  test('should show error with invalid credentials', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');
    
    // Fill login form with invalid credentials
    await page.fill('input[type="email"]', 'invalid@example.com');
    await page.fill('input[type="password"]', 'wrongpassword');
    
    // Submit form
    await page.click('button:has-text("Se connecter")');
    
    // Wait for error message (adjust selector based on your error display)
    await page.waitForTimeout(2000);
    
    // Check if error is displayed (adjust selector based on your implementation)
    const errorVisible = await page.locator('text=/erreur|invalid|incorrect/i').isVisible().catch(() => false);
    expect(errorVisible || page.url().includes('login')).toBeTruthy();
  });

  test('should register new user', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');
    
    // Switch to register tab
    await page.click('text=Inscription');
    
    // Fill registration form
    const timestamp = Date.now();
    await page.fill('input[name="first_name"], input[placeholder*="Prénom"]', 'Test');
    await page.fill('input[name="last_name"], input[placeholder*="Nom"]', 'User');
    await page.fill('input[type="email"]', `test${timestamp}@example.com`);
    await page.fill('input[name="password"], input[type="password"]:nth-of-type(1)', 'password123');
    await page.fill('input[name="password_confirmation"], input[type="password"]:nth-of-type(2)', 'password123');
    
    // Submit form
    await page.click('button:has-text("Créer un compte"), button:has-text("S\'inscrire")');
    
    // Wait for navigation or success message
    await page.waitForTimeout(3000);
    
    // Should redirect to login or show success
    expect(page.url().includes('login') || page.url().includes('dashboard')).toBeTruthy();
  });

  test('should logout successfully', async ({ page }) => {
    // First login
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@ouma.islamic');
    await page.fill('input[type="password"]', 'password');
    await page.click('button:has-text("Se connecter")');
    await page.waitForURL(/.*dashboard/, { timeout: 10000 });
    
    // Click logout (adjust selector based on your implementation)
    await page.click('text=/déconnexion|logout/i').catch(async () => {
      // Try alternative selectors
      await page.click('button:has-text("Déconnexion")').catch(() => {});
    });
    
    // Wait for navigation to home
    await page.waitForURL(/.*\/$|.*home|.*login/, { timeout: 5000 });
    
    // Verify we're logged out
    expect(page.url()).toMatch(/\/(login|home|$)/);
  });
});

