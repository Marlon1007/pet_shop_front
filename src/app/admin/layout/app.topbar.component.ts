import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../auth/services/auth.service';
import { MenuItem } from 'primeng/api';
import { LayoutService } from "./service/app.layout.service";

@Component({
    selector: 'app-topbar',
    templateUrl: './app.topbar.component.html'
})
export class AppTopBarComponent {

    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);
    signingOut = false;
    signOutError = '';

    items!: MenuItem[];

    @ViewChild('menubutton') menuButton!: ElementRef;

    @ViewChild('topbarmenubutton') topbarMenuButton!: ElementRef;

    @ViewChild('topbarmenu') menu!: ElementRef;

    constructor(public layoutService: LayoutService) { }

    signOut(): void {
        if (this.signingOut) return;
        this.signOutError = '';
        const token = this.auth.getToken();
        if (!token) {
            this.finishSignOut();
            return;
        }

        this.signingOut = true;
        this.auth.logout(token).pipe(finalize(() => this.signingOut = false)).subscribe({
            next: () => this.finishSignOut(),
            error: (error: HttpErrorResponse) => {
                if (error.status === 401) this.finishSignOut();
                else this.signOutError = 'Unable to sign out. Please try again.';
            },
        });
    }

    private finishSignOut(): void {
        this.auth.clearSession();
        this.layoutService.state.profileSidebarVisible = false;
        void this.router.navigate(['/auth/login'], { replaceUrl: true });
    }
}
