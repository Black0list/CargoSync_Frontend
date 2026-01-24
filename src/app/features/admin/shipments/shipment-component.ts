import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../../shared/components/side-bar/side-bar';

@Component({
  selector: 'app-shipment-component',
  standalone: true,
  imports: [CommonModule, SidebarComponent],
  templateUrl: './shipment-component.html',
  styleUrl: './shipment-component.css',
})
export class ShipmentComponent {
  // Logic to be handled by user
}
