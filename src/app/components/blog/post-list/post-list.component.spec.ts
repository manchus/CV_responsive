import { categoryLabel, categoryKey, categoryTerms } from '../categories';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { BlogService } from '../../../services/blog.service';
import { PostListComponent } from './post-list.component';

describe('PostListComponent', () => {
  let list: PostListComponent;

  beforeEach(async () => {
    const posts = Array.from({length: 14}, (_, i) => ({
      id: String(i), title: 'Résumé ' + i, author: 'Germán',
      createdAt: i === 0 ? null : {toDate: () => new Date(2025, 0, i)},
      categories: [i % 2 ? 'Café' : 'Cafeteria'],
      content: [{type: 'paragraph', data: 'français'}, {type: 'code', data: {content: 'SQL'}}]
    }));
    TestBed.configureTestingModule({
      imports: [PostListComponent],
      providers: [
        {provide: BlogService, useValue: {getPosts: async () => posts}},
        {provide: ActivatedRoute, useValue: {queryParamMap: of(convertToParamMap({}))}},
        {provide: Router, useValue: {navigate: jasmine.createSpy()}}
      ]
    });
    TestBed.overrideComponent(PostListComponent, { set: { template: '', imports: [] } });
    list = TestBed.createComponent(PostListComponent).componentInstance;
    await list.ngOnInit();
    list.size.set(6);
  });

  it('keeps existing categories searchable when the language changes', () => {
    expect(categoryLabel('tecnologia', 'en')).toBe('Technology');
    expect(categoryLabel('programacion', 'es')).toBe('Programación');
    expect(categoryLabel('educación', 'fr')).toBe('Éducation');
    expect(categoryLabel('Custom', 'en')).toBe('Custom');
    expect(categoryKey('Design')).toBe(categoryKey('diseño'));
    expect(categoryTerms('programación')).toContain('Programming');
    expect(categoryTerms('programacion')).toContain('Programmation');
  });

  it('uses six or three posts per page and clamps out-of-range pages', () => {
    expect(list.visible().length).toBe(6);
    list.update(3);
    expect(list.visible().length).toBe(2);
    list.size.set(3);
    expect(list.total()).toBe(5);
    expect(list.visible().length).toBe(3);
    list.update(999);
    expect(list.page()).toBe(5);
  });

  it('combines exact categories with accent-insensitive terms across fields', () => {
    list.category.set('cafe');
    list.query.set('RESUME   francais german sql');
    expect(list.results().length).toBe(7);
    list.query.set('unknown');
    expect(list.visible()).toEqual([]);
    list.reset();
    expect(list.results().length).toBe(14);
  });

  it('orders timestamps in both directions and leaves missing dates last', () => {
    expect(list.results()[0].id).toBe('13');
    list.oldest.set(true);
    expect(list.results()[0].id).toBe('1');
    expect(list.results().at(-1)?.id).toBe('0');
  });
});
