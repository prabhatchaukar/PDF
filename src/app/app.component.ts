import { Component, OnInit } from '@angular/core';
import { UpiDataService } from './upi-data.service';
import { ChartOptions, ChartType } from 'chart.js';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  tableData: any[] = [];
  displayedColumns: string[] = [];

  labelField: string = 'name';
  valueField: string = 'math';

  barChartData: any = { labels: [], datasets: [] };
  barChartOptions: ChartOptions = { responsive: true };
  barChartType: ChartType = 'bar';

  pieChartData: any = { labels: [], datasets: [] };
  pieChartOptions: ChartOptions = { responsive: true };
  pieChartType: ChartType = 'pie';

  constructor(private upiService: UpiDataService) {}

  ngOnInit() {
    this.upiService.getData().subscribe(data => {
      this.tableData = data.students || data;

      const keys = new Set<string>();
      this.tableData.forEach(item => Object.keys(item).forEach(k => keys.add(k)));
      this.displayedColumns = Array.from(keys);

      const filteredData = this.tableData.filter(
        row => row[this.labelField] !== undefined && row[this.valueField] !== undefined
      );

      this.barChartData = {
        labels: filteredData.map(d => d[this.labelField]),
        datasets: [{ label: this.valueField, data: filteredData.map(d => d[this.valueField]), backgroundColor: '#42A5F5' }]
      };

      this.pieChartData = {
        labels: filteredData.map(d => d[this.labelField]),
        datasets: [{ data: filteredData.map(d => d[this.valueField]), backgroundColor: filteredData.map(() => '#' + Math.floor(Math.random() * 16777215).toString(16)) }]
      };
    });
  }

exportPDF() {
  const data = document.getElementById('reportContent')!;
  html2canvas(data).then(canvas => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    // A4 के size
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    // margin in mm
    const margin = 20;

    // image width & height (canvas को page में fit करें)
    const imgWidth = pageWidth - 2 * margin;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    // canvas to image
    const contentDataURL = canvas.toDataURL('image/png');

    // image add करना pdf में
    pdf.addImage(contentDataURL, 'PNG', margin, margin, imgWidth, imgHeight);
    
    pdf.save('report.pdf');
  });
}

}
