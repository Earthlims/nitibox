import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'

// TODO: Add your full Firebase config from Project Settings → General → Your apps
// Currently using databaseURL only (works if your DB rules allow public read)
const firebaseConfig = {
  apiKey: 'AIzaSyAAYgGHB_L7yKOIg83BCPt6Q0axNuLEL9E',
  authDomain: 'nitibox-6dde8.firebaseapp.com',
  databaseURL: 'https://nitibox-6dde8-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'nitibox-6dde8',
  storageBucket: 'nitibox-6dde8.appspot.com',
  messagingSenderId: '947962905879',
  appId: '1:947962905879:web:68205409615d6b9f83e352',
}

const app = initializeApp(firebaseConfig)
export const db = getDatabase(app)
