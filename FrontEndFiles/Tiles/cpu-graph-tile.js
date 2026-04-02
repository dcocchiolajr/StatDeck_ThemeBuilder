/**
 * CPU Graph Tile
 * Displays CPU usage as a line graph
 */

class CPUGraphTile extends BaseTile {
    constructor(config) {
        super(config);
        this.history = [];
        this.maxHistory = this.tileConfig.history_seconds || 60;
        this.chart = null;
        
        this.createChart();
    }
    
    createElement() {
        super.createElement();
        
        // Add header
 
        const header = document.createElement('div');
        header.className = 'tile-header';
        
        const isCustomLabel = !!this.tileConfig.label;
        const labelText = isCustomLabel ? this.tileConfig.label : 'CPU Usage';
        
        // Custom labels pop with the bright Value Color
        const lc = this.getLabelColor() || (isCustomLabel ? (this.style.color || 'var(--theme-secondary)') : '');
        const colorStyle = lc ? `style="color: ${lc} !important;"` : '';
        
        header.innerHTML = `<span class="tile-label" ${colorStyle}>${labelText}</span>`;
        this.element.appendChild(header);
        
        // Add chart container
        const container = document.createElement('div');
        container.className = 'chart-container';
        const canvas = document.createElement('canvas');
        container.appendChild(canvas);
        this.element.appendChild(container);
        this.canvas = canvas;
    }
    
    createChart() {
        const ctx = this.canvas.getContext('2d');
        
        // Listen to the properties panel dropdown
        const graphStyle = this.style.graphStyle || 'bar';
        
        let chartType = 'line';
        let fill = false;
        
        // THE FIX: Check for graphColor first! Fallback to standard cyan if blank.
        const baseColor = this.style.graphColor || this.style.color || '#00ffff';
        let bgColor = 'transparent';

        // Translate the dropdown selection into Chart.js settings
        if (graphStyle === 'bar') {
            chartType = 'bar';
            bgColor = baseColor + 'cc'; // Solid/slightly transparent bars
        } else if (graphStyle === 'area' || this.tileConfig.fill_under) {
            chartType = 'line';
            fill = true;
            bgColor = baseColor + '33'; // Faded area fill
        }
        
        this.chart = new Chart(ctx, {
            type: chartType,
            data: {
                labels: [],
                datasets: [{
                    label: 'CPU %',
                    data: [],
                    borderColor: baseColor,
                    backgroundColor: bgColor,
                    fill: fill,
                    tension: 0.4,
                    borderWidth: chartType === 'bar' ? 0 : 2,
                    borderRadius: chartType === 'bar' ? 2 : 0,
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { display: false },
                    y: {
                        min: 0,
                        max: 100,
                        ticks: { color: '#666', font: { size: 10 } },
                        grid: { color: '#333' }
                    }
                },
                animation: { duration: 0 }
            }
        });
    }
    
    updateData(statsData) {
        const value = this.getValue(statsData);
        if (value === null) return;
        
        // Add to history
        this.history.push(value);
        if (this.history.length > this.maxHistory) {
            this.history.shift();
        }
        
        // Update chart
        this.chart.data.labels = this.history.map((_, i) => '');
        this.chart.data.datasets[0].data = this.history;
        this.chart.update();
    }
}
