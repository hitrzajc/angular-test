import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { TimeTrackerService } from '../services/time-tracker.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-time-tracking',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './time-tracking.component.html',
  styleUrl: './time-tracking.component.css'
})
export class TimeTrackingComponent implements OnInit, OnDestroy {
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
      this.timeTracker.startTracking('time-tracking', this.currentUser);
      this.loadTimeData();
      this.pages = this.timeTracker.getPages();
      
      // Posodobi podatke vsako sekundo za živo posodabljanje
      this.intervalId = setInterval(() => {
        this.timeTracker.stopCurrentTracking(this.currentUser);
        this.timeTracker.startTracking('time-tracking', this.currentUser);
        this.loadTimeData();
      }, 1000);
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

  public loadTimeData(): void {
    if (this.currentUser) {
      this.timeData = this.timeTracker.getCurrentUserTimeData(this.currentUser);
    }
  }

  formatTime(milliseconds: number): string {
    return this.timeTracker.formatTime(milliseconds || 0);
  }

  getPageDisplayName(page: string): string {
    const displayNames: { [key: string]: string } = {
      'home': 'Domov',
      'page1': 'Stran 1',
      'page2': 'Stran 2',
      'page3': 'Stran 3',
      'time-tracking': 'Pregled časov'
    };
    return displayNames[page] || page;
  }

  getTotalTime(): number {
    return Object.values(this.timeData).reduce((total, time) => total + (time[1] || 0), 0);
  }

  getPercentage(page: string): number {
    const total = this.getTotalTime();
    if (total === 0) return 0;
    const pageTime = this.timeData[page] || [0, 0];
    return (pageTime[1] / total) * 100;
  }

  trackByPage(index: number, page: string): string {
    return page;
  }

  logout(): void {
    if (this.currentUser) {
      this.timeTracker.stopCurrentTracking(this.currentUser);
    }
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
