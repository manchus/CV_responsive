import { Injectable, EventEmitter } from '@angular/core';
import {
  collection,
  query,
  orderBy,
  Firestore,
  collectionData,
  docData,
  addDoc,
  deleteDoc,
  doc,
  where,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  increment,
} from '@angular/fire/firestore';
import { Subject, switchMap, map, combineLatest, Observable, from } from 'rxjs';
import { Experience } from '../models/post.model';

interface Profile {
  id?: string;
  sentence: string;
}

@Injectable({
  providedIn: 'root',
})
export class SharedService {
  private countdownEndSource = new Subject<void>();
  public countdownEnd$ = this.countdownEndSource.asObservable();
  hitDetailNew = new EventEmitter<string>();
  projectDetailNew = new EventEmitter<string>();

  workHit: string = '';

  constructor(private firestore: Firestore) {}

  mapToExperience(data: any): Experience {
    return {
      id: data.id || '',
      n: data.n || '',
      job: data.job || '',
      cia: data.cia || '',
      city: data.city || '',
      year: data.year || '',
      hit: data.hit || '',
      details: (data.details || []).map((detail: any) => ({
        id: detail.id || '',
        d: detail.d || '',
        position: detail.position || 'general',
      })),
    };
  }

  getWorkHit(): string {
    return this.workHit;
  }

  async getProfileP(lang: string): Promise<Profile[]> {
    const profileCollection = collection(this.firestore, `${lang}/profile/profile`);
    const q = query(profileCollection, orderBy('id'));
    const profileSnapshot = await getDocs(q);
    return profileSnapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Profile));
  }

  getProfile(lang: string): Observable<Profile[]> {
    const profileCollection = collection(this.firestore, `${lang}/profile/profile`);
    const q = query(profileCollection, orderBy('id'));
    return from(
      getDocs(q).then((snapshot) =>
        snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Profile))
      )
    );
  }

  getSkills(lang: string): Observable<any[]> {
    const skillsCollection = collection(this.firestore, `${lang}/skills/skill`);
    const q = query(skillsCollection, orderBy('id'));
    return from(
      getDocs(q).then((snapshot) =>
        snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as any))
      )
    );
  }

  getExperience(lang: string): Observable<any[]> {
    const experienceCollection = collection(this.firestore, `${lang}/experiences/experience`);
    const q = query(experienceCollection, orderBy('n'));
    return collectionData(q, { idField: 'id' });
  }

  getExperienceWithDetails(lang: string): Observable<any[]> {
    const experienceCollection = collection(this.firestore, `${lang}/experiences/experience`);
    const q = query(experienceCollection, orderBy('n'));

    return collectionData(q, { idField: 'id' }).pipe(
      switchMap((experiences) => {
        if (!experiences || experiences.length === 0) {
          return from([[]]);
        }
        const experiencesWithDetails = experiences.map((exp) => {
          const detailsCollection = collection(
            this.firestore,
            `${lang}/experiences/experience/${exp.id}/details`
          );
          return collectionData(detailsCollection, { idField: 'id' }).pipe(
            map((details) => ({
              ...exp,
              details,
            }))
          );
        });
        return combineLatest(experiencesWithDetails);
      })
    );
  }

  getProjects(lang: string): Observable<any[]> {
    const projectsCollection = collection(this.firestore, `${lang}/projects/project`);
    const q = query(projectsCollection, orderBy('n'));
    return from(
      getDocs(q).then((snapshot) =>
        snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as any))
      )
    );
  }

  getProject(lang: string, item: string): Observable<any> {
    const docRef = doc(this.firestore, `${lang}/projects/project/${item}`);
    return docData(docRef);
  }

  getDetailsExperience(idExp: string): Observable<any[]> {
    const experienceCollection = collection(this.firestore, `${idExp}/details`);
    return collectionData(experienceCollection, { idField: 'id' });
  }

  getVolunt(lang: string): Observable<any[]> {
    const profileCollection = collection(this.firestore, lang);
    return collectionData(profileCollection, { idField: 'id' });
  }

  getVoluntDetail(lang: string): Observable<any[]> {
    const skillsCollection = collection(this.firestore, `${lang}/volunteering/volunteering`);
    const q = query(skillsCollection, orderBy('n'));
    return collectionData(q, { idField: 'id' });
  }

  getStudy(lang: string): Observable<any[]> {
    const studyCollection = collection(this.firestore, `${lang}/studies/study`);
    const q = query(studyCollection, orderBy('n'));
    return collectionData(q, { idField: 'id' });
  }

  addSkill(desc: string) {
    const data = { detail: desc };
    const skillsCollection = collection(this.firestore, 'skills');
    return addDoc(skillsCollection, data);
  }

  deleteSkill(id: string) {
    const docRef = doc(this.firestore, 'skills/' + id);
    return deleteDoc(docRef);
  }

  async getCounter(): Promise<number> {
    const counterRef = doc(this.firestore, 'counters', 'visitCounter');
    const counterSnap = await getDoc(counterRef);

    if (counterSnap.exists()) {
      return counterSnap.data()['count'];
    } else {
      await setDoc(counterRef, { count: 0 });
      return 0;
    }
  }

  async incrementCounter(): Promise<void> {
    const counterRef = doc(this.firestore, 'counters', 'visitCounter');
    await updateDoc(counterRef, {
      count: increment(1),
    });
  }
}
