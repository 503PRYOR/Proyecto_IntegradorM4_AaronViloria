import { getFirestore } from 'firebase/firestore'
import { getFirebaseApp } from './firebase'

export function getFirebaseDb() {
  return getFirestore(getFirebaseApp())
}
