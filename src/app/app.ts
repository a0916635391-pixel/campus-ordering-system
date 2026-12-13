import { Component, signal } from '@angular/core';
import { HomePage } from './pages/home';

@Component({
  selector: 'app-root',
  imports: [HomePage],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('Campus-Ordering-System');
}