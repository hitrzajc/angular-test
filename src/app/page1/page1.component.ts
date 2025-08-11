import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { TimeTrackerService } from '../services/time-tracker.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-page1',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './page1.component.html',
  styleUrl: './page1.component.css'
})
export class Page1Component implements OnInit, OnDestroy {
  currentUser: string  = '';
  timeData: { [page: string]: [number, number] } = {};
  pages: string[] = [];
  private intervalId: any;

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly timeTracker: TimeTrackerService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (this.currentUser) {
      this.timeTracker.startTracking('page1', this.currentUser);
    }
    this.intervalId = setInterval(() => {
      this.timeTracker.stopCurrentTracking(this.currentUser);
      this.timeTracker.startTracking('page1', this.currentUser);
      this.loadTimeData();
    }, 1000);
  }
  
  private loadTimeData(): void {
    if (this.currentUser) {
      this.timeData = this.timeTracker.getCurrentUserTimeData(this.currentUser);
    }
  }

  ngOnDestroy(): void {
    if (this.currentUser) {
      this.timeTracker.stopCurrentTracking(this.currentUser);
    }
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  logout(): void {
    if (this.currentUser) {
      this.timeTracker.stopCurrentTracking(this.currentUser);
    }
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
