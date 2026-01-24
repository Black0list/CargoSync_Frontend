import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../../shared/components/side-bar/side-bar';

@Component({
  selector: 'app-order-component',
  standalone: true,
  imports: [CommonModule, SidebarComponent],
  templateUrl: './order-component.html',
  styleUrl: './order-component.css',
})
export class OrderComponent {
  // Logic to be handled by user
}
