<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Hapus Data Post</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">Hapus Data Post</ion-title>
        </ion-toolbar>
      </ion-header>
      <ion-list>
        <ion-item>
          <ion-input label="POS ID " v-model="postid" readonly></ion-input>
        </ion-item>
        <ion-item>
          <ion-input label="Judul" v-model="Judul" readonly></ion-input>
        </ion-item>
        <ion-item>
          <ion-input label="Deskripsi" v-model="Deskripsi" readonly></ion-input>
        </ion-item>
        <ion-item>
          <ion-input label="User ID" v-model="userId" readonly></ion-input>
        </ion-item>
        <ion-item>
          <ion-button color="danger" @click="deletePost">HAPUS</ion-button>
        </ion-item>
      </ion-list>
      <ExploreContainer name="" />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/vue';
import ExploreContainer from '@/components/ExploreContainer.vue';
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { IonList, IonItem, IonInput } from '@ionic/vue';
import { IonButton } from '@ionic/vue';
import axios from 'axios';

const router = useRouter();
const route = useRoute();

const postid = ref('');
const Judul = ref('');
const Deskripsi = ref('');
const userId = ref('');

onMounted(async () => {
  const id = route.params.id;
  try {
    const response = await axios.get(`https://jsonplaceholder.typicode.com/posts/${id}`);
    Judul.value = response.data.title;
    Deskripsi.value = response.data.body;
    userId.value = response.data.userId;
    postid.value = response.data.id;
  } catch (error) {
    console.error('Error fetching data:', error);
  }
});

const deletePost = async () => {
  try {
    const response = await axios.delete(
      `https://jsonplaceholder.typicode.com/posts/${postid.value}`
    );
    console.log("Data berhasil dihapus:", response.data);

    // balik ke Tab1 setelah delete
    router.push("/tabs/tab1");
  } catch (error) {
    console.error("Gagal menghapus data:", error);
  }
};
</script>
