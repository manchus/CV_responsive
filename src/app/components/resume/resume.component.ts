import { Component, Output, EventEmitter, DestroyRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExperienceComponent } from './experience/experience.component';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { SharedService } from '../../services/shared.service';
import { Experience, Detail } from '../../models/post.model';

@Component({
  selector: 'app-resume',
  standalone: true,
  imports: [TranslocoModule, CommonModule, ExperienceComponent, FormsModule],
  templateUrl: './resume.component.html',
  styleUrl: './resume.component.css',
})
export class ResumeComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private translocoService = inject(TranslocoService);
  private service = inject(SharedService);

  @Output() hitDetail = new EventEmitter<string>();
  @Output() projectDetail = new EventEmitter<string>();

  currentLang: string = this.translocoService.getActiveLang();
  profSelected: string = 'dev';

  profile: any[] = [];
  projects: any[] = [];
  skills: any[] = [];
  experiencesFull: Experience[] = [];
  studies: any[] = [];

  experiencePath: string = '';
  volunt: any[] = [];
  voluntDetail: any[] = [];
  isGeneratingPdf = false;

  readonly profileOptions = [
    { key: 'dev', icon: 'fa-code' },
    { key: 'db', icon: 'fa-database' },
    { key: 'tech', icon: 'fa-screwdriver-wrench' },
    { key: 'appsupport', icon: 'fa-laptop-code' },
  ];

  positionTitles: { [key: string]: string } = {
    dev: 'profiles.dev',
    db: 'profiles.db',
    tech: 'profiles.tech',
    appsupport: 'profiles.appsupport',
  };

  ngOnInit() {
    this.translocoService.langChanges$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((lang) => {
        this.currentLang = lang;
        this.refreshSkills();
      });

    this.refreshSkills();
  }

  detailSkills(activeHit: string) {
    this.hitDetail.emit(activeHit);
    this.service.hitDetailNew.emit(activeHit);
  }

  updateProfil(selected: string) {
    this.profSelected = selected;
  }

  detailProject(activeProject: string) {
    this.projectDetail.emit(activeProject);
    this.service.projectDetailNew.emit(activeProject);
  }

  refreshSkills() {
    this.service
      .getProfile('hv_' + this.currentLang)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((res) => {
        this.profile = res;
      });

    this.service
      .getProjects('hv_' + this.currentLang)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((res) => (this.projects = res));

    this.service
      .getSkills('hv_' + this.currentLang)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((res) => (this.skills = res));

    this.service
      .getExperienceWithDetails('hv_' + this.currentLang)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((res) => {
        this.experiencesFull = res.map((item) => ({
          ...this.service.mapToExperience(item),
          details: item.details
            ? item.details.map((d: any) => ({
                id: d.id,
                d: d.d,
                position: d.position,
              }))
            : [],
        }));
      });

    this.experiencePath = 'hv_' + this.currentLang + '/experiences/experience/';

    this.service
      .getVolunt('hv_' + this.currentLang)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((res) => (this.volunt = res));

    this.service
      .getVoluntDetail('hv_' + this.currentLang)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((res) => (this.voluntDetail = res));

    this.service
      .getStudy('hv_' + this.currentLang)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((res) => (this.studies = res));
  }

  async generatePDF() {
    if (this.isGeneratingPdf) return;
    this.isGeneratingPdf = true;

    try {
      const selected = this.profSelected;
      const language = this.currentLang;
      const [pdfMakeModule, pdfFontsModule, imageDataUrl, headerIcon] =
        await Promise.all([
          import('pdfmake/build/pdfmake'),
          import('pdfmake/build/vfs_fonts'),
          this.getImageAsBase64('assets/img/competency.png'),
          this.getProfileIcon(selected),
        ]);

      if (selected !== this.profSelected || language !== this.currentLang) return;

      const pdfMake: any = (pdfMakeModule as any).default ?? pdfMakeModule;
      const pdfFonts: any = (pdfFontsModule as any).default ?? pdfFontsModule;
      if (typeof pdfMake.addVirtualFileSystem === 'function') {
        pdfMake.addVirtualFileSystem(pdfFonts);
      } else if (pdfFonts?.pdfMake?.vfs) {
        pdfMake.vfs = pdfFonts.pdfMake.vfs;
      }

      const docDefinition = {
        pageSize: 'A4',
        pageMargins: [36, 36, 36, 36],
        defaultStyle: { fontSize: 11, lineHeight: 1.04 },
        footer: (page: number, total: number) => ({
          text: `German Herrera  |  ${page} / ${total}`,
          alignment: 'right', fontSize: 9, color: '#526477', margin: [0, 8, 36, 0]
        }),
        styles: {
          section: { fontSize: 14, bold: true, color: '#44546A', margin: [0, 7, 0, 4] },
          job: { fontSize: 12, bold: true },
          contact: { fontSize: 10, alignment: 'right' }
        },
        content: [
          {
            columns: [
              { ...headerIcon, width: 44 },
              {
                width: '*',
                stack: [
                  { text: ['German ', { text: 'Herrera', bold: true }], fontSize: 22 },
                  { text: this.translocoService.translate(this.positionTitles[selected]),
                    fontSize: 16, bold: true, color: '#44546A' }
                ]
              },
              {
                width: 155, style: 'contact',
                stack: ['+1 (438) 408-1220', 'germanherrera75@hotmail.com', 'LinkedIn/ in/german-herrera']
              }
            ],
            columnGap: 10, margin: [0, 0, 0, 10]
          },
          ...this.buildProfiPDF(),
          {
            columns: [
              { image: imageDataUrl, width: 22, margin: [0, 4, 0, 0] },
              { text: this.translocoService.translate('skills'), style: 'section' }
            ],
            columnGap: 6
          },
          { ul: this.buildSkillsPDF() },
          { text: this.translocoService.translate('experience'), style: 'section' },
          ...this.buildExperiencePDF(),
          {
            unbreakable: true,
            stack: [
              { text: this.translocoService.translate('study'), style: 'section' },
              ...this.buildStudiesPDF()
            ]
          }
        ]
      };

      pdfMake.createPdf(docDefinition).open();
    } catch (error) {
      console.error('Failed to generate PDF:', error);
    } finally {
      this.isGeneratingPdf = false;
    }
  }

  private buildProfiPDF(): any[] {
    return this.profile
      .filter(p => p.position === this.profSelected || p.position === 'general')
      .map(p => ({ text: p.sentence, margin: [0, 0, 0, 5] }));
  }

  private buildSkillsPDF(): any[] {
    return this.skills
      .filter((p: any) => p.position === this.profSelected || p.position === 'general')
      .map((p: any) => ({ text: p.p, margin: [0, 0, 0, 2] }));
  }

  private buildStudiesPDF(): any[] {
    return this.studies.map((p: any) => ({
      text: [
        { text: `${p.level} ${p.name}`, bold: true },
        ` | ${p.year} — ${p.place}, ${p.city}`
      ],
      margin: [0, 0, 0, 4]
    }));
  }

  private buildExperiencePDF(): any[] {
    return this.experiencesFull.map((e: Experience) => ({
      margin: [0, 3, 0, 5],
      stack: [
        {
          unbreakable: true,
          stack: [
            { text: [{ text: e.job, style: 'job' }, ` | ${e.year}`] },
            { text: `${e.cia} | ${e.city}`, italics: true, color: '#44546A' },
            { text: e.hit, margin: [0, 2, 0, 2] }
          ]
        },
        {
          ul: (e.details || [])
            .filter(detail => detail.position === this.profSelected || detail.position === 'general')
            .map((detail: Detail) => ({
              unbreakable: true,
              stack: [{ text: detail.d, margin: [0, 0, 0, 2] }]
            }))
        }
      ]
    }));
  }

  private async getProfileIcon(profile: string) {
    if (profile === 'appsupport') {
      return {
        svg: `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
          <rect x="6" y="9" width="52" height="39" rx="4" fill="#44546A"/>
          <rect x="10" y="13" width="44" height="31" fill="#FFFFFF"/>
          <path d="M24 22 L17 29 L24 36 M40 22 L47 29 L40 36 M35 19 L29 39"
                fill="none" stroke="#44546A" stroke-width="3"/>
          <path d="M1 50 H63 L58 56 H6 Z" fill="#44546A"/>
        </svg>`,
      };
    }
    return { image: await this.getImageAsBase64(`assets/img/${profile}.png`) };
  }

  private getImageAsBase64(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.onload = function() {
      const reader = new FileReader();
      reader.onloadend = function() {
        resolve(reader.result as string);
      };
      reader.readAsDataURL(xhr.response);
    };
    xhr.onerror = reject;
    xhr.open('GET', url);
    xhr.responseType = 'blob';
    xhr.send();
  });
}

}
