import { Component, inject, signal } from '@angular/core';
import { 
  ReactiveFormsModule, 
  FormBuilder, 
  FormGroup, 
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import { RegisterRequest } from '../../interfaces/register-request';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink], 
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  currentStep = 1; 
  isLoading = false;
  apiError = '';
  successMessage = signal('');

  registerForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [
      Validators.required, 
      Validators.minLength(8),
      this.passwordStrengthValidator
    ]],
    confirmPassword: ['', [Validators.required]],
    
    firstName: ['', [Validators.required]],
    lastName: ['', [Validators.required]],
    phoneNumber: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]]
  }, { validators: this.passwordMatchValidator });

  nextStep(): void {
    const emailControl = this.registerForm.get('email');
    const passControl = this.registerForm.get('password');
    const confirmControl = this.registerForm.get('confirmPassword');

    emailControl?.markAsTouched();
    passControl?.markAsTouched();
    confirmControl?.markAsTouched();

    if (emailControl?.valid && passControl?.valid && confirmControl?.valid && !this.registerForm.hasError('passwordMismatch')) {
      this.currentStep = 2;
    }
  }

  prevStep(): void {
    this.currentStep = 1;
  }

  onSubmit(): void {
    this.apiError = '';
    
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const { confirmPassword, ...requestData } = this.registerForm.value;
    const request: RegisterRequest = requestData;

    this.authService.register(request).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage.set('Registration successful! Redirecting to login...');
        
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 3000);
      },
      error: (err) => {
        this.isLoading = false;
        this.apiError = 'Registration failed. Please try again.';
        console.error(err);
      }
    });
  }

  shouldShowError(fieldName: string): boolean {
    const field = this.registerForm.get(fieldName);
    return !!(field && field.invalid && (field.touched));
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    
    if (password && confirmPassword && password !== confirmPassword) {
      control.get('confirmPassword')?.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    return null;
  }

  private passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) return null;

    const errors: ValidationErrors = {};
    
    if (!/[A-Z]/.test(value)) errors['missingUpper'] = true;
    if (!/[a-z]/.test(value)) errors['missingLower'] = true;
    if (!/\d/.test(value)) errors['missingNumber'] = true;
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) errors['missingSpecial'] = true;

    return Object.keys(errors).length > 0 ? errors : null;
  }
}