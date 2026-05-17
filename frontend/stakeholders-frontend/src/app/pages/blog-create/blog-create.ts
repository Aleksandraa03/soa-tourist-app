import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BlogService } from '../../services/blog.service';

interface BlogFormData {
  title: string;
  description: string;
  images: File[];
}

@Component({
  selector: 'app-blog-create',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './blog-create.html',
  styleUrl: './blog-create.css'
})
export class BlogCreateComponent {
  formData: BlogFormData = {
    title: '',
    description: '',
    images: []
  };

  imagePreviews: string[] = [];
  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private blogService: BlogService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files) return;

    const files = Array.from(input.files);
    
    // Limit to 5 images
    if (files.length + this.formData.images.length > 5) {
      this.errorMessage = 'Maximum 5 images allowed.';
      return;
    }

    this.formData.images = [...this.formData.images, ...files];

    // Generate previews
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          this.imagePreviews.push(e.target.result as string);
          this.cdr.detectChanges();
        }
      };
      reader.readAsDataURL(file);
    });

    this.errorMessage = '';
  }

  removeImage(index: number): void {
    this.formData.images.splice(index, 1);
    this.imagePreviews.splice(index, 1);
    this.cdr.detectChanges();
  }

  submitForm(): void {
    this.errorMessage = '';
    this.successMessage = '';

    // Validation
    if (!this.formData.title.trim()) {
      this.errorMessage = 'Title is required.';
      return;
    }

    if (!this.formData.description.trim()) {
      this.errorMessage = 'Description is required.';
      return;
    }

    if (this.formData.title.trim().length < 3) {
      this.errorMessage = 'Title must be at least 3 characters.';
      return;
    }

    if (this.formData.description.trim().length < 10) {
      this.errorMessage = 'Description must be at least 10 characters.';
      return;
    }

    const authorId = this.resolveUserId();
    if (!authorId) {
      this.errorMessage = 'You must be logged in to create a blog.';
      return;
    }

    this.createBlog(authorId);
  }

  private createBlog(authorId: string): void {
    this.loading = true;

    // Backend očekuje JSON format
    const payload = {
      authorId: authorId,
      title: this.formData.title.trim(),
      description: this.formData.description.trim()
      // Slike mogu biti dodane kao polje ako backend to podržava
      // Za sada - osnovni podaci bez slika
    };

    this.blogService.createBlog(payload).subscribe({
      next: () => {
        this.successMessage = 'Blog created successfully!';
        this.errorMessage = '';
        
        // Reset form
        this.formData = { title: '', description: '', images: [] };
        this.imagePreviews = [];
        this.loading = false;
        this.cdr.detectChanges();

        // Redirect to blog list after 2 seconds
        setTimeout(() => {
          this.router.navigate(['/blogs']);
        }, 2000);
      },
      error: (err) => {
        console.error('Blog creation error:', err);
        this.errorMessage = err.error?.message || 'Failed to create blog. Make sure blogs-service is running.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private resolveUserId(): string {
    const storedUserId = localStorage.getItem('userId');
    if (storedUserId && storedUserId.trim() !== '') {
      return storedUserId;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      return '';
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const userId = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];

      if (userId !== undefined && userId !== null && String(userId).trim() !== '') {
        return String(userId);
      }
    } catch {
      return '';
    }

    return '';
  }
}
