import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { 
  ReactiveFormsModule, 
  FormBuilder, 
  FormGroup, 
  Validators 
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import { LoginRequest } from '../../interfaces/login-request';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  isLoading = false;
  loginError = '';

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  onSubmit(): void {
    this.loginError = ''; 

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const request: LoginRequest = this.loginForm.value;

    this.authService.login(request).subscribe({
      next: () => { 
        this.isLoading = false;
        
        const role = this.authService.getUserRole(); 
        console.log('Logged in user role:', role);
        if (role === 'Admin') {
          this.router.navigate(['/admin']);
        } 
        else if (role === 'WarehouseManager') {
          this.router.navigate(['/inventory']); // or wherever users go
        } 
        else if (role === 'Customer') {
          this.router.navigate(['/shop/customer/catalog']);
        }
        else if (role === 'SalesExecutive') {
          this.router.navigate(['/shop/sales/catalog']);
        }
        else if (role === 'FinanceOfficer') {
          this.router.navigate(['/finance']);
        }
        else {
          this.router.navigate(['/']); 
        }
      },
      error: (err) => {
        this.isLoading = false;
        // Optional: specific check if 401 vs 500
        this.loginError = err.error?.message || 'Invalid email or password.';
        console.error('Login failed', err);
        this.cdr.detectChanges();
      }
    });
  }

  shouldShowError(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field && field.invalid && (field.touched)); // Removed redundant check
  }
}