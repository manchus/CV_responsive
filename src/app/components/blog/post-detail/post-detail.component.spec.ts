import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject, of } from 'rxjs';
import { BlogService } from '../../../services/blog.service';
import { TranslationService } from '../../../services/translation.service';
import { Post } from '../../../models/post.model';
import { minutes, recommendations, PostDetailComponent } from './post-detail.component';

function article(id: string, title = 'Angular', categories = ['diseño']): Post {
  return { id, title, categories, author: '', lang: 'en', summary: '', content: [],
    createdAt: new Date(), updatedAt: new Date(), isHtml: false, likes: 0, dislikes: 0 };
}

describe('Article reader', () => {
  it('counts visible multilingual words without HTML tags or image URLs', () => {
    const p = article('1');
    expect(minutes(p)).toBe(1);
    p.isHtml = true;
    p.summary = '<strong>École</strong>';
    p.content = [{type:'paragraph', data:'diseño '.repeat(199)}, {type:'image',data:{url:'https://example.org'}}];
    expect(minutes(p)).toBe(1);
    p.content.push({type:'quote',data:'Hello'});
    expect(minutes(p)).toBe(2);
  });

  it('matches category aliases and title words, excluding self and unrelated posts', () => {
    const p = article('a');
    expect(recommendations(p, [p, article('b','CSS',['Design']), article('c','Angular',[]),
      article('d','React',[])]).map(item => item.id)).toEqual(['c','b']);
    expect(recommendations(p,['1','2','3','4'].map(id => article(id))).length).toBe(3);
  });

  it('replaces links and reaction state when following another post', async () => {
    const params = new BehaviorSubject(convertToParamMap({id:'one'}));
    const posts = [article('one'),article('two','SQL & data')];
    TestBed.configureTestingModule({
      imports:[PostDetailComponent],
      providers:[
        {provide:ActivatedRoute,useValue:{paramMap:params}},
        {provide:BlogService,useValue:{getPostById:async (id:string)=>posts.find(p=>p.id===id),
          getPosts:async()=>posts, likePost:async()=>{}}},
        {provide:TranslocoService,useValue:{langChanges$:of('fr')}},
        {provide:TranslationService,useValue:{}}
      ]
    });
    TestBed.overrideComponent(PostDetailComponent,{set:{template:'', imports:[]}});
    const reader = TestBed.createComponent(PostDetailComponent).componentInstance;
    await Promise.resolve();
    await reader.vote(posts[0],true);
    expect(reader.canVote).toBeFalse();
    params.next(convertToParamMap({id:'two'}));
    await Promise.resolve();
    expect(reader.canVote).toBeTrue();
    expect(reader.url).toBe('https://germanherrera.co/post/two');
    expect(reader.linkedin).toContain(encodeURIComponent(reader.url));
    expect(reader.facebook).toContain(encodeURIComponent(reader.url));
    expect(reader.email).toContain('SQL%20%26%20data');
  });
});
