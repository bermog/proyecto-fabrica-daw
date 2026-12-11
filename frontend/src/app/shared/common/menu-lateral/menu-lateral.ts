import { Component } from '@angular/core';
import { MatListItem, MatNavList } from '@angular/material/list';
import { RouterLink } from '@angular/router';

@Component({
  imports: [MatNavList, MatListItem, RouterLink],
  selector: 'fhg-menu-lateral',
  templateUrl: './menu-lateral.html',
})
export class MenuLateral {}
