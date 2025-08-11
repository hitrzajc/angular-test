import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  username = '';
  errorMessage = '';

  constructor(private readonly authService: AuthService, private readonly router: Router) {}

  ngOnInit(): void {
    // Če je uporabnik že prijavljen, ga preusmeri na home
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/home']);
    }
  }

  onLogin(): void {
    if (this.authService.login(this.username)) {
      this.router.navigate(['/home']);
    } else {
      this.errorMessage = 'Prosimo vnesite veljavno uporabniško ime.';
    }
  }
}
