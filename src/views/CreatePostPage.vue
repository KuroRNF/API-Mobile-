<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Tambah Data Post</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <ion-list class="ion-padding">

        <ion-item>
          <ion-input label="Judul" v-model="Judul" placeholder="Masukkan judul post"></ion-input>
        </ion-item>

        <ion-item>
          <ion-input label="Deskripsi" v-model="Deskripsi" placeholder="Masukkan deskripsi"></ion-input>
        </ion-item>

        <ion-item>
          <ion-input label="User ID" v-model="userId" placeholder="Masukkan ID user"></ion-input>
        </ion-item>

        <ion-item>
          <ion-label position="stacked">Gambar</ion-label>
          <input type="file" accept="image/*" @change="handleFileUpload" />
        </ion-item>

        <ion-item lines="none">
          <ion-button expand="block" @click="submitForm">Simpan</ion-button>
        </ion-item>

      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonInput, IonButton, IonLabel } from '@ionic/vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '@/utils/axios';

const router = useRouter();

// form data
const Judul = ref('');
const Deskripsi = ref('');
const userId = ref('');
const gambarBase64 = ref<string | null>(null);

// ubah gambar jadi base64
const handleFileUpload = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    gambarBase64.value = (reader.result as string).split(',')[1];
  };
  reader.readAsDataURL(file);
};

// kirim ke backend API
const submitForm = async () => {
  if (!Judul.value || !Deskripsi.value) {
    alert('Judul dan Deskripsi wajib diisi!');
    return;
  }

  try {
    const response = await api.post('/data', {
      Judul: Judul.value,
      Deskripsi: Deskripsi.value,
      User_id: userId.value || 1,
      gambar: gambarBase64.value
    });

    if (response.data.success) {
      alert('✅ Data berhasil ditambahkan!');
      router.push('/tabs/tab2');
    } else {
      alert('❌ Gagal menambah data: ' + response.data.message);
    }
  } catch (error) {
    console.error('❌ Gagal menambah data:', error);
    alert('Terjadi kesalahan saat menambah data.');
  }
};
</script>

<style scoped>
input[type="file"] {
  margin-top: 8px;
  font-size: 14px;
}
</style>
