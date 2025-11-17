<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Login</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div style="max-width: 400px; margin: 50px auto;">
        <ion-item>
          <ion-label position="floating">Username</ion-label>
          <ion-input v-model="username" type="text"></ion-input>
        </ion-item>

        <ion-item>
          <ion-label position="floating">Password</ion-label>
          <ion-input v-model="password" type="password"></ion-input>
        </ion-item>

        <ion-button expand="block" color="success" @click="login" class="ion-margin-top">
          Masuk
        </ion-button>

        <ion-text color="danger" v-if="errorMessage">
          <p class="ion-padding-top">{{ errorMessage }}</p>
        </ion-text>

        <ion-text color="success" v-if="successMessage">
          <p class="ion-padding-top">{{ successMessage }}</p>
        </ion-text>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonInput, IonItem, IonLabel, IonText } from '@ionic/vue';
import axios from 'axios';
import { ref } from 'vue';
import { useRouter } from 'vue-router'

const router = useRouter()

const username = ref('')
const password = ref('')
const errorMessage = ref('')
const successMessage = ref('')

const login = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const res = await axios.post('http://localhost:3000/login', {
      username: username.value,
      password: password.value
    })

    if (res.data.success) {
      successMessage.value = 'Login berhasil!'
      
      // Simpan token dan user data
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      
      console.log('✅ Token tersimpan di localStorage')
      
      setTimeout(() => {
        router.push('/tabs/tab2')
      }, 1000)
    } else {
      errorMessage.value = res.data.message || 'Login gagal'
    }
  } catch (err) {
    console.error('Login error:', err)
    errorMessage.value = 'Gagal terhubung ke server'
  }
}
</script>

<style scoped>
ion-item {
  margin-top: 10px;
}
</style>