import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-forbidden',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="forbidden-container">
      <div class="glass-card">
        <div class="error-code">403</div>
        <div class="divider"></div>
        <h1>Access Denied</h1>
        <p>Oops! You don't have permission to access this area. It's restricted to authorized users only.</p>
        <div class="icon-wrapper">
          <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="lock-icon">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
        </div>
        <button routerLink="/home" class="home-button">
          Take Me Home
        </button>
      </div>
    </div>
  `,
    styles: [`
    .forbidden-container {
      height: 100vh;
      width: 100vw;
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle at top left, #2c3e50, #000000);
      font-family: 'Outfit', sans-serif;
      overflow: hidden;
      position: fixed;
      top: 0;
      left: 0;
      z-index: 9999;
    }

    .glass-card {
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(15px);
      -webkit-backdrop-filter: blur(15px);
      border: 1px border rgba(255, 255, 255, 0.1);
      border-radius: 24px;
      padding: 60px;
      text-align: center;
      width: 90%;
      max-width: 500px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
      animation: fadeIn 0.8s ease-out;
    }

    .error-code {
      font-size: 80px;
      font-weight: 800;
      background: linear-gradient(135deg, #ff9f43 0%, #ff6b6b 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      line-height: 1;
      margin-bottom: 20px;
    }

    .divider {
      width: 40px;
      height: 4px;
      background: #ff9f43;
      margin: 0 auto 30px;
      border-radius: 2px;
    }

    h1 {
      color: white;
      font-size: 32px;
      margin-bottom: 15px;
      font-weight: 700;
    }

    p {
      color: #a0aec0;
      font-size: 16px;
      line-height: 1.6;
      margin-bottom: 40px;
    }

    .icon-wrapper {
      margin-bottom: 40px;
      color: rgba(255, 159, 67, 0.2);
    }

    .lock-icon {
      animation: pulse 2s infinite;
    }

    .home-button {
      background: linear-gradient(135deg, #ff9f43 0%, #ff6b6b 100%);
      color: white;
      border: none;
      padding: 14px 32px;
      font-size: 16px;
      font-weight: 600;
      border-radius: 12px;
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
      box-shadow: 0 10px 20px rgba(255, 159, 67, 0.3);
    }

    .home-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 15px 30px rgba(255, 159, 67, 0.4);
    }

    .home-button:active {
      transform: translateY(0);
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes pulse {
      0% { transform: scale(1); opacity: 0.8; }
      50% { transform: scale(1.05); opacity: 1; color: rgba(255, 159, 67, 0.5); }
      100% { transform: scale(1); opacity: 0.8; }
    }
  `]
})
export class ForbiddenComponent { }
