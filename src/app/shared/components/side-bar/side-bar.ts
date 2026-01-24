import {Component, Output, EventEmitter, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../services/cart.service';
import {AuthService} from '../../../core/services/auth-service';
import {SIDEBAR_MENU} from '../../models/sidebar-menu.config';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './side-bar.html',
  styleUrls: ['./side-bar.css'],
})
export class SidebarComponent implements OnInit{
  @Output() collapsedChange = new EventEmitter<boolean>();

  isCollapsed = false;
  isDarkMode = false;
  userName: string | null = null;
  menu = SIDEBAR_MENU.map(item => {
    if (item.label === 'Cart') {
      return { ...item, actionFunction: () => this.cartService.toggleSidebar() };
    }
    return item;
  });

  constructor(public cartService: CartService, public authService: AuthService) {
    this.loadTheme();
    this.loadCollapseState();
    this.loadUser();
  }

  ngOnInit() {
    this.authService.getRoles().subscribe(() => {
    });
  }

  loadUser() {
    this.userName = localStorage.getItem('name');
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
    localStorage.setItem('sidebarCollapsed', String(this.isCollapsed));
    this.collapsedChange.emit(this.isCollapsed);

    if (this.isCollapsed) {
      document.body.classList.add('sidebar-collapsed');
    } else {
      document.body.classList.remove('sidebar-collapsed');
    }
  }

  loadCollapseState() {
    const saved = localStorage.getItem('sidebarCollapsed');
    if (saved === 'true') {
      this.isCollapsed = true;
      document.body.classList.add('sidebar-collapsed');
    }
  }

  loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      this.isDarkMode = savedTheme === 'dark';
    } else {
      this.isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    this.applyTheme();
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    this.applyTheme();
    localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
  }

  private applyTheme() {
    if (this.isDarkMode) {
      document.body.setAttribute('data-theme', 'dark');
    } else {
      document.body.removeAttribute('data-theme');
    }
  }

  handleAction(action: string) {
    switch(action) {
      case 'toggleCart':
        this.cartService.toggleSidebar();
        break;

      case 'logout':
        this.authService.logout();
        break;

      default:
        console.warn('No handler for action', action);
    }
  }

}
