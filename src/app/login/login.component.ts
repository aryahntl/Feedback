
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {

  credentials = {
    userName: '',
    password: ''
  };

  showPassword = false;
  isLoading = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onLogin(): void {

    if (!this.credentials.userName || !this.credentials.password) {
      this.errorMessage = 'Please enter your username and password.';
      return;
    }

    this.errorMessage = '';
    this.isLoading = true;

    this.authService.login(
      this.credentials.userName,
      this.credentials.password
    ).subscribe(
      (response: any) => {

        this.isLoading = false;

        if (!response || !response.token || !response.Memberships) {
          this.errorMessage = 'Invalid authentication response.';
          return;
        }

        const activeMemberships = response.Memberships.filter(
          (membership: any) =>
            String(membership.IsActive).toLowerCase() === 'true'
        );

        if (activeMemberships.length === 0) {
          this.errorMessage = 'No active organization membership found.';
          return;
        }

        // Store authentication token consistently with AuthService.
        localStorage.setItem('jwttoken', response.token);

        sessionStorage.setItem(
          'capsMemberships',
          JSON.stringify(activeMemberships)
        );

        if (activeMemberships.length === 1) {

          const membership = activeMemberships[0];

          sessionStorage.setItem(
            'currentMembership',
            JSON.stringify(membership)
          );

          // Update the application's current user.
          this.authService.setActiveMembership(membership);

          this.router.navigate(['/MeetingDashboard']);

        } else {

          this.router.navigate([
            '/meeting-organizer/select-organization'
          ]);

        }

      },
      (error: any) => {

        this.isLoading = false;

        if (error.status === 401) {
          this.errorMessage = 'Invalid username or password.';
        } else {
          this.errorMessage =
            'Unable to connect to authentication service. Please try again.';
        }

        console.error('Login error:', error);
      }
    );
  }
}
