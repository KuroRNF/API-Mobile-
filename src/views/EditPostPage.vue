<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Edit Data Post</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <ion-list class="ion-padding">
        <ion-item>
          <ion-input label="Post ID" v-model="postid" readonly></ion-input>
        </ion-item>

        <ion-item>
          <ion-input label="Judul" v-model="Judul"></ion-input>
        </ion-item>

        <ion-item>
          <ion-input label="Deskripsi" v-model="Deskripsi"></ion-input>
        </ion-item>

        <ion-item>
          <ion-input label="User ID" v-model="userId"></ion-input>
        </ion-item>

        <ion-item lines="none">
          <ion-button expand="block" @click="submitForm">Simpan Perubahan</ion-button>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonInput, IonButton } from '@ionic/vue';
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import api from '@/utils/axios';

const router = useRouter();
const route = useRoute();

const postid = ref('');
const Judul = ref('');
const Deskripsi = ref('');
const userId = ref('');

onMounted(async () => {
  const id = route.params.id;
  try {
    // 🔹 Ambil data berdasarkan ID
    const response = await api.get(`/data/${id}`);

    // Karena struktur JSON kamu adalah { success: true, data: {...} }
    const data = response.data.data;

    postid.value = data.Post_id;
    Judul.value = data.Judul;
    Deskripsi.value = data.Deskripsi;
    userId.value = data.User_id;

  } catch (error) {
    console.error('❌ Error fetching data:', error);
    alert('Gagal memuat data postingan.');
  }
});

const submitForm = async () => {
  try {
    // 🔹 Gunakan endpoint PUT yang benar
    const response = await api.put(`/data/${postid.value}`, {
      Judul: Judul.value,
      Deskripsi: Deskripsi.value,
      User_id: userId.value
    });

    if (response.data.success) {
      alert('✅ Data berhasil diperbarui!');
      router.push('/tabs/tab2'); // kembali ke halaman daftar post
    } else {
      alert('❌ Gagal memperbarui data: ' + response.data.message);
    }
  } catch (error) {
    console.error('❌ Gagal update data:', error);
    alert('Terjadi kesalahan saat mengupdate data.');
  }
};
</script>
