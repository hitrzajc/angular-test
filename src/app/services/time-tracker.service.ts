import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

interface TimeData {
  [page: string]: [number, number]; // PRVI_CAS, SKUPEN CAS
}

interface UserTimeData {
  [username: string]: TimeData;
}

@Injectable({
  providedIn: 'root'
})
export class TimeTrackerService {
  private currentPage: string | null = null;
  private startTime: number = 0;
  private readonly timeDataSubject = new BehaviorSubject<TimeData>({});
  public timeData$ = this.timeDataSubject.asObservable();

  private readonly pages = [
    'home',
    'page1', 
    'page2',
    'page3',
    'time-tracking'
  ];

  constructor() {}

  startTracking(page: string, username: string): void {
    this.stopCurrentTracking(username);
    
    if (this.pages.includes(page)) {
      this.currentPage = page;
      this.startTime = Date.now();
    }
  }

  stopCurrentTracking(username: string): void {
    if (this.currentPage && this.startTime > 0) {
      const timeSpent = Date.now() - this.startTime;
      this.addTime(this.currentPage, timeSpent, username);
      this.currentPage = null;
      this.startTime = 0;
    }
  }

  private addTime(page: string, timeSpent: number, username: string): void {
    const allUserData = this.getUserTimeData();
    
    if (!allUserData[username]) {
      allUserData[username] = {};
    }

    if (!allUserData[username][page]) {
      allUserData[username][page] = [0, 0];
    }

    allUserData[username][page][1] += timeSpent;
    allUserData[username][page][0] = Date.now();
    
    this.saveUserTimeData(allUserData);
    this.timeDataSubject.next(allUserData[username]);
  }

  getUserTimeData(): UserTimeData {
    const data = localStorage.getItem('userTimeData');
    return data ? JSON.parse(data) : {};
  }

  private saveUserTimeData(data: UserTimeData): void {
    localStorage.setItem('userTimeData', JSON.stringify(data));
  }

  getCurrentUserTimeData(username: string): TimeData {
    // this.stopCurrentTracking(username);
    // this.startTracking(this.currentPage, username);
    const allData = this.getUserTimeData();
    const userData = allData[username] || {};
    this.timeDataSubject.next(userData);
    console.log('Current user time data:', this.timeDataSubject.value);
    // return userData;
    return this.timeDataSubject.value
  }

  formatTime(milliseconds: number): string {
    const seconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${remainingSeconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    } else {
      return `${remainingSeconds}s`;
    }
  }

  getPages(): string[] {
    return [...this.pages];
  }
}



