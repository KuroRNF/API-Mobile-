<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Tab 1</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">Tab 1</ion-title>
        </ion-toolbar>
      </ion-header>

      <ion-button @click="() => router.push('/tabs/create')">Tambah Data</ion-button>
       
      <!-- Looping data -->
      <ion-card 
        v-for="post in (data || [])" 
        :key="post.id" 
        style="width: 50%; margin: auto; margin-top: 20px;"
      >
        <ion-card-header>
          <ion-card-title>{{post.title}}</ion-card-title>
        </ion-card-header>

        <ion-card-content>
          {{post.body}}
        </ion-card-content>

        <!-- Ubah -->
        <ion-button 
          fill="clear" 
          color="success" 
          @click="() => router.push(`/tabs/edit/${post.id}`)"
        >
          Ubah
        </ion-button>

        <!-- Hapus -->
        <ion-button 
          fill="clear" 
          color="danger" 
          @click="deletePost(post.id)"
        >
          Hapus
        </ion-button>
      </ion-card>

      <ExploreContainer name="" />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/vue';
import ExploreContainer from '@/components/ExploreContainer.vue';
import axios from 'axios';
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

const data = ref<Post[] | null>(null);

onMounted(async () => {
  try {
    const response = await axios.get('https://jsonplaceholder.typicode.com/posts');
    data.value = response.data;
  } catch (error) {
    console.error('Error fetching data:', error);
  }
});

// fungsi hapus post
const deletePost = async (id: number) => {
  try {
    await axios.delete(`https://jsonplaceholder.typicode.com/posts/${id}`);
    console.log(`Post ${id} berhasil dihapus`);
    
    // update array data agar card langsung hilang dari UI
    if (data.value) {
      data.value = data.value.filter(post => post.id !== id);
    }
  } catch (error) {
    console.error(`Gagal menghapus post ${id}:`, error);
  }
};
</script>
