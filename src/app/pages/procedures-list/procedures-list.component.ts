import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ProcedureService } from '../../services/procedure.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';


@Component(
{
    selector: 'app-procedures-list',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './procedures-list.component.html',
    styleUrl: './procedures-list.component.scss'
})


export class ProceduresListComponent implements OnInit
{
    private procedureService = inject(ProcedureService);
    procedures = this.procedureService.proceduresList; // Directly leverage service array signal
    totalProcedures = computed(() => this.procedures().length);
    pendingProcedures = computed(() => this.procedures().filter(item => item.status === 'En attente').length);
    validatedProcedures = computed(() => this.procedures().filter(item => item.status === 'Validé').length);
    isLoading = signal(true);
    errorMessage = signal<string | null>(null);
    isModalOpen = signal(false);
    isSubmitting = signal(false);
    formReference = signal('');
    formName = signal('');
    formModule = signal('');
    formStatus = signal('En attente');
    ngOnInit() : void
    {
        this.fetchProcedures();
    }
    fetchProcedures() : void
    {
        this.procedureService.getProcedures().subscribe(
        {
            next: () => this.isLoading.set(false),
            error: () =>
            {
                this.errorMessage.set('Impossible de charger les procédures.');
                this.isLoading.set(false);
            }
        });
    }
    openModal() : void
    {
        const autoRef = 'PR-' + new Date().getFullYear() + '-' + Math.floor(100 + Math.random() * 900);
        this.formReference.set(autoRef);
        this.formName.set('');
        this.formModule.set('');
        this.formStatus.set('En attente');
        this.isModalOpen.set(true);
    }
    closeModal() : void
    {
        this.isModalOpen.set(false);
        this.isSubmitting.set(false);
        this.formReference.set('');
        this.formName.set('');
        this.formModule.set('');
        this.formStatus.set('En attente');
    }
    submitProcedure() : void
    {
        if (!this.formName() || !this.formModule() || !this.formReference()) return;
        this.isSubmitting.set(true);
        const payload =
        {
            reference: this.formReference(),
            name: this.formName(),
            module: this.formModule(),
            status: this.formStatus()
        };
        this.procedureService.createProcedure(payload).subscribe(
        {
            next: () =>
            {
                this.isSubmitting.set(false);
                this.procedures.update(list => [
                    ...list,
                    {
                        id: Date.now(),
                        reference: this.formReference(),
                        name: this.formName(),
                        module: this.formModule(),
                        status: this.formStatus(),
                        created_at: new Date().toISOString()
                    }
                ]);
                this.closeModal(); // Clean closure on successful completion response
            },
            error: (err) =>
            {
                this.isSubmitting.set(false);
                alert(err.error?.message || "Une erreur est survenue lors de l'enregistrement.");
            }
        });
    }
}