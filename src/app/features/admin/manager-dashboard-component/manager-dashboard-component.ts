import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminStatsService } from '../admin-dashboard-component/service/admin-stats.service';
import { SidebarComponent } from '../../../shared/components/side-bar/side-bar';
import { NgApexchartsModule } from "ng-apexcharts";
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-manager-dashboard',
    standalone: true,
    imports: [CommonModule, SidebarComponent, NgApexchartsModule, RouterLink],
    templateUrl: './manager-dashboard-component.html',
    styleUrl: '../admin-dashboard-component/admin-dashboard-component.css',
})
export class ManagerDashboardComponent implements OnInit, OnDestroy {
    stats: any = {};
    loading = true;

    public statusChartOptions: any;
    public stockChartOptions: any;
    private themeObserver: MutationObserver | null = null;
    private isDarkMode = false;

    constructor(private statsService: AdminStatsService) { }

    ngOnInit(): void {
        this.loadStats();
        this.detectTheme();
        this.setupThemeObserver();
    }

    ngOnDestroy(): void {
        if (this.themeObserver) {
            this.themeObserver.disconnect();
        }
    }

    private detectTheme() {
        this.isDarkMode = document.body.getAttribute('data-theme') === 'dark';
    }

    private setupThemeObserver() {
        this.themeObserver = new MutationObserver(() => {
            const currentMode = document.body.getAttribute('data-theme') === 'dark';
            if (currentMode !== this.isDarkMode) {
                this.isDarkMode = currentMode;
                if (!this.loading) {
                    this.initCharts();
                }
            }
        });

        this.themeObserver.observe(document.body, {
            attributes: true,
            attributeFilter: ['data-theme']
        });
    }

    loadStats() {
        this.statsService.getStats().subscribe({
            next: (data) => {
                this.stats = data;
                this.initCharts();
                this.loading = false;
            },
            error: (err) => {
                console.error('Error loading stats:', err);
                this.loading = false;
            }
        });
    }

    initCharts() {
        const textColor = this.isDarkMode ? "#ffffff" : "#1a1a2e";
        const chartTheme = this.isDarkMode ? "dark" : "light";

        const statusLabels = Object.keys(this.stats.ordersByStatus || {});
        const statusValues = Object.values(this.stats.ordersByStatus || {});

        this.statusChartOptions = {
            series: statusValues,
            theme: { mode: chartTheme, palette: 'palette1' },
            chart: { type: "donut", height: 350, background: 'transparent' },
            labels: statusLabels,
            colors: ["#FF9F43", "#28C76F", "#EA5455", "#7367F0", "#00CFE8"],
            legend: { position: 'bottom', labels: { colors: textColor } },
            stroke: { show: false },
            dataLabels: { enabled: true, style: { colors: ['#fff'] } },
            responsive: [{ breakpoint: 480, options: { chart: { width: 200 } } }]
        };

        this.stockChartOptions = {
            series: [{ name: "Inventory Stats", data: [this.stats.totalManagedProductsInInventory || 0, this.stats.lowStockCount || 0] }],
            theme: { mode: chartTheme },
            chart: { type: "bar", height: 350, background: 'transparent', toolbar: { show: false } },
            plotOptions: { bar: { horizontal: false, columnWidth: "40%", borderRadius: 8 } },
            dataLabels: { enabled: false },
            xaxis: {
                categories: ["Total Managed Products", "Low Stock Products"],
                labels: { style: { colors: textColor } }
            },
            yaxis: { labels: { style: { colors: textColor } } },
            grid: { borderColor: this.isDarkMode ? "#3d4f7c" : "#e9ecef" },
            colors: ["#7367F0", "#EA5455"],
            tooltip: {
                theme: chartTheme,
                y: { formatter: (val: any) => val + " products" }
            }
        };
    }
}
