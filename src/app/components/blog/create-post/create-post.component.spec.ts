import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { BlogService } from '../../../services/blog.service';
import { StorageService } from '../../../services/storage.service';
import { AuthService } from '../../../services/auth.service';

import { CreatePostComponent } from './create-post.component';

describe('CreatePostComponent', () => {
  let component: CreatePostComponent;
  const auth = { isAdmin$: of(true) };
  let write: jasmine.Spy;
  let navigate: jasmine.Spy;

  beforeEach(async () => {
    auth.isAdmin$ = of(true);
    write = jasmine.createSpy('createPost').and.resolveTo();
    navigate = jasmine.createSpy('navigate');
    TestBed.configureTestingModule({
      providers: [
        { provide: BlogService, useValue: { createPost: write } },
        { provide: AuthService, useValue: auth },
        { provide: StorageService, useValue: {} },
        { provide: Router, useValue: { navigate } }
      ]
    });
    component = TestBed.runInInjectionContext(() => new CreatePostComponent());
    component.imageUrl = 'https://example.org/image.png';
    component.title = ' Draft ';
  });

  it('blocks invalid posts even after upload', async () => {
    for (const title of ['', '  ', 'a'.repeat(201)]) {
      component.title = title;
      await component.onSubmit();
    }
    component.title = 'Valid';
    component.author = 'a'.repeat(101);
    await component.onSubmit();
    expect(write).not.toHaveBeenCalled();
  });

  it('publishes once for concurrent clicks', async () => {
    await Promise.all([component.onSubmit(), component.onSubmit()]);
    expect(write).toHaveBeenCalledOnceWith(jasmine.objectContaining({title: 'Draft', author: 'Anonymous'}));
    expect(navigate).toHaveBeenCalledWith(['/posts']);
  });

  it('preserves the draft when admin verification fails', async () => {
    auth.isAdmin$ = of(false);
    await component.onSubmit();
    expect(write).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
    expect(component.publishError).toContain('administrator');
  });

  it('reports Firestore denial and permits a retry', async () => {
    write.and.rejectWith({code: 'permission-denied'});
    await component.onSubmit();
    expect(component.publishError).toContain('Firestore');
    expect(component.title).toBe(' Draft ');
    expect(navigate).not.toHaveBeenCalled();
    write.and.resolveTo();
    await component.onSubmit();
    expect(navigate).toHaveBeenCalledTimes(1);
  });
});
