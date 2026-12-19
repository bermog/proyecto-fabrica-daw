import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Cabecera } from '../cabecera/cabecera';
import { MenuLateral } from '../menu-lateral/menu-lateral';

@Component({
  imports: [RouterOutlet, Cabecera, MenuLateral],
  selector: 'hg-main-layout',
  templateUrl: './main-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayout {}
