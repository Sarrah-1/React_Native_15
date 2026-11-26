import axios from 'axios';

// Transforme une erreur Axios en message lisible, sans détails sensibles
export function getErrorMessage(error: unknown, fallback = 'Une erreur est survenue.'): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Erreur réseau : vérifiez que le serveur tourne et que le téléphone est sur le même Wi-Fi.';
    }
    if (error.response.status === 403) return 'Accès refusé : droits insuffisants.';
    const serverMsg = (error.response.data as { error?: string } | undefined)?.error;
    if (serverMsg) return serverMsg;
  }
  return fallback;
}
