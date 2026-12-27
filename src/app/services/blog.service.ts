import { Injectable } from '@angular/core';
import {
  Firestore,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  Timestamp,
  increment,
} from '@angular/fire/firestore';

import { Post } from '../models/post.model';

@Injectable({
  providedIn: 'root',
})
export class BlogService {
  constructor(private db: Firestore) {}

  async getPosts(): Promise<Post[]> {
    const postsCol = collection(this.db, 'posts');
    const postSnapshot = await getDocs(postsCol);
    return postSnapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Post));
  }

  async getPostById(id: string): Promise<Post | null> {
    const postRef = doc(this.db, 'posts', id);
    const postSnap = await getDoc(postRef);

    if (postSnap.exists()) {
      const postData = postSnap.data();

      const createdAt = postData['createdAt']?.toDate
        ? (postData['createdAt'] as Timestamp).toDate()
        : new Date(postData['createdAt'] || Date.now());
      const updatedAt = postData['updatedAt']?.toDate
        ? (postData['updatedAt'] as Timestamp).toDate()
        : new Date(postData['updatedAt'] || Date.now());

      return {
        id: postSnap.id,
        ...postData,
        createdAt,
        updatedAt,
      } as Post;
    } else {
      return null;
    }
  }

  async createPost(post: Post): Promise<void> {
    const postsCol = collection(this.db, 'posts');
    await addDoc(postsCol, {
      ...post,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async updatePost(id: string, post: Partial<Post>): Promise<void> {
    const postRef = doc(this.db, 'posts', id);
    await updateDoc(postRef, {
      ...post,
      updatedAt: new Date(),
    });
  }

  async deletePost(id: string): Promise<void> {
    const postRef = doc(this.db, 'posts', id);
    await deleteDoc(postRef);
  }

  async likePost(id: string): Promise<void> {
    const postRef = doc(this.db, 'posts', id);
    await updateDoc(postRef, {
      likes: increment(1),
    });
  }

  async dislikePost(id: string): Promise<void> {
    const postRef = doc(this.db, 'posts', id);
    await updateDoc(postRef, {
      dislikes: increment(1),
    });
  }
}



