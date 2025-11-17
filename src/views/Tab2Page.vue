<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Daftar Postingan</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="logout">Logout</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">Postingan</ion-title>
        </ion-toolbar>
      </ion-header>

      <!-- Tombol tambah data -->
      <ion-button expand="block" color="primary" @click="() => router.push('/tabs/create')" class="ion-margin">
        Tambah Data
      </ion-button>

      <!-- Looping data -->
      <ion-card
        v-for="post in (data || [])"
        :key="post.Post_id"
        style="width: 90%; max-width: 600px; margin: 20px auto;"
      >
        <ion-card-header>
          <ion-card-title>{{ post.Judul }}</ion-card-title>
        </ion-card-header>

        <ion-card-content>
          <!-- Gambar jika ada -->
          <div v-if="post.gambar">
            <img
              :src="'data:image/jpeg;base64,' + post.gambar"
              style="width: 100%; margin-bottom: 10px; border-radius: 8px;"
              alt="Gambar"
            />
          </div>
          
          <!-- Deskripsi -->
          <p>{{ post.Deskripsi }}</p>

          <!-- Tombol aksi -->
          <div style="margin-top: 15px;">
            <ion-button
              size="small"
              color="warning"
              @click="() => router.push(`/tabs/edit/${post.Post_id}`)"
            >
              Ubah
            </ion-button>

            <ion-button
              size="small"
              color="danger"
              @click="deletePost(post.Post_id)"
            >
              Hapus
            </ion-button>
          </div>
        </ion-card-content>
      </ion-card>

      <!-- Pesan jika data kosong -->
      <div v-if="data.length === 0" style="text-align: center; padding: 50px;">
        <p>Belum ada postingan. Klik "Tambah Data" untuk membuat postingan baru.</p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonButtons,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  alertController
} from '@ionic/vue';
import api from '@/utils/axios';
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

// Tipe data sesuai field database
interface Post {
  Post_id: number;
  Judul: string;
  Deskripsi: string;
  User_id: number;
  gambar?: string;
}

const data = ref<Post[]>([]);

// Load data
const loadData = async () => {
  try {
    const response = await api.get('/data'); // ✅ PERBAIKAN DI SINI
    if (response.data.success) {
      data.value = response.data.data;
      console.log('✅ Data diterima:', data.value);
    } else {
      console.error('❌ Response error:', response.data.message);
    }
  } catch (error: any) {
    console.error('❌ Error fetching data:', error);
    
    if (error?.response?.status === 401 || error?.response?.status === 403) {
      console.log('Token expired, akan redirect ke login...');
    }
  }
};

// Fungsi hapus post
const deletePost = async (id: number) => {
  const alert = await alertController.create({
    header: 'Konfirmasi',
    message: 'Yakin ingin menghapus postingan ini?',
    buttons: [
      {
        text: 'Batal',
        role: 'cancel'
      },
      {
        text: 'Hapus',
        role: 'destructive',
        handler: async () => {
          try {
            const res = await api.delete(`/data/${id}`); // ✅ PERBAIKAN DI SINI
            console.log("✅ Respon delete:", res.data);

            if (res.data.success) {
              // Hapus dari array lokal
              data.value = data.value.filter(post => post.Post_id !== id);
              
              const successAlert = await alertController.create({
                header: 'Berhasil',
                message: 'Postingan berhasil dihapus',
                buttons: ['OK']
              });
              await successAlert.present();
            } else {
              const errorAlert = await alertController.create({
                header: 'Gagal',
                message: res.data.message || 'Gagal menghapus postingan',
                buttons: ['OK']
              });
              await errorAlert.present();
            }
          } catch (error: any) {
            console.error("❌ Error Axios:", error);
            const errorAlert = await alertController.create({
              header: 'Error',
              message: 'Terjadi kesalahan koneksi API',
              buttons: ['OK']
            });
            await errorAlert.present();
          }
        }
      }
    ]
  });
  
  await alert.present();
};

// Fungsi logout
const logout = async () => {
  const alert = await alertController.create({
    header: 'Konfirmasi',
    message: 'Yakin ingin logout?',
    buttons: [
      {
        text: 'Batal',
        role: 'cancel'
      },
      {
        text: 'Logout',
        handler: () => {
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          router.push('/login');
        }
      }
    ]
  });
  await alert.present();
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
ion-card {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}
</style>