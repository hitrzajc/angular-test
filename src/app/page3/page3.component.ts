import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { TimeTrackerService } from '../services/time-tracker.service';
import { CommonModule } from '@angular/common';
// import { TimeTrackingComponent } from '../time-tracking/time-tracking.component';

@Component({
  selector: 'app-page3',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './page3.component.html',
  styleUrl: './page3.component.css'
})
export class Page3Component implements OnInit, OnDestroy {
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
      this.timeTracker.startTracking('page3', this.currentUser);
    }
    this.intervalId = setInterval(() => {
        this.timeTracker.stopCurrentTracking(this.currentUser);
        this.timeTracker.startTracking('page3', this.currentUser);
        this.loadTimeData();
      }, 1000);
  }

  
  private loadTimeData(): void {
    if (this.currentUser) {
      this.timeData = this.timeTracker.getCurrentUserTimeData(this.currentUser);
    }
  }


  ngOnDestroy(): void {
    console.log('Page3Component destroyed');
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
