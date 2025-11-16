import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeamStats } from '../../models/dashboard.model';
// interface TeamStats {
//   clients: number;
//   developers: number;
//   support: number;
//   clientsPercent: number;
//   developersPercent: number;
//   supportPercent: number;
// }

interface Activity {
  user: string;
  userInitial: string;
  action: string;
  time: string;
}

@Component({
  selector: 'app-team-overview',
  templateUrl: './team-overview.component.html',
  styleUrls: ['./team-overview.component.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class TeamOverviewComponent {
  @Input() teamStats: TeamStats = {
    clients: 0,
    developers: 0,
    support: 0,
    clientsPercent: 0,
    developersPercent: 0,
    supportPercent: 0,
  };
  @Input() recentActivities: Activity[] = [];
}