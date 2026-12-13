import { type CacheAxiosResponse, type CachedStorageValue } from 'axios-cache-interceptor';

import service, { CACHE_KEYS } from './service';
import type { DiscogsVinyl, Vinyl, VinylPlay } from '../types';

export const getVinyls = async () : Promise<Vinyl[]> => {
  try {
    // @ts-ignore
    const response = await service.get('/vinyls/', { id: CACHE_KEYS.LIST_VINYLS });
    const data = response.data;
    data.sort((a: any, b: any) => {
      if (a.favorite && !b.favorite) return -1;
      if (!a.favorite && b.favorite) return 1;
      if (a.artist.toLowerCase() > b.artist.toLowerCase()) return 1
      if (a.artist.toLowerCase() < b.artist.toLowerCase()) return -1
      if (a.published > b.published) return 1

      return -1
    });
    return data;
  } catch (e) {
    console.error(e);
    throw e;
  }
};

export const createVinyl = async (releaseId: string | undefined) => {
  return service.post('/vinyls/', { releaseId }, {
    // @ts-ignore
    cache: {
      update: {
        [CACHE_KEYS.LIST_VINYLS]: (cache: CachedStorageValue,vinylResponse: CacheAxiosResponse) => {
          if (cache.state !== 'cached') return 'ignore';
          cache.data.data = [vinylResponse.data].concat(cache.data.data);

          return cache;
        },
        [CACHE_KEYS.ME]: 'delete'
      },
    }
  });
}

export const getVinyl = async (id: string): Promise<Vinyl> => {
  try {
    // @ts-ignore
    const response = await service.get(`/vinyls/${id}`, { id: CACHE_KEYS.vinyl(id) });
    return response.data;
  } catch(e) {
    console.error(e);
    throw e;
  }
}

export const favoriteVinyl = async (id: string, favorite: boolean): Promise<Vinyl> => {
  const response = await service.put(`/vinyls/${id}/favorite`, { favorite }, {
    // @ts-ignore
    cache: {
      update: {
        [CACHE_KEYS.LIST_VINYLS]: (cache: CachedStorageValue) => {
          if (cache.state !== 'cached') return 'ignore';
          // @ts-ignore
          cache.data.data = cache.data.data.map(
            (v: Vinyl) => v.id === id ? { ...v, favorite } : v
          );
          return cache;
        },
        [CACHE_KEYS.vinyl(id)]: (cache: CachedStorageValue, res: CacheAxiosResponse) => {
          if (cache.state !== 'cached') return 'ignore';
          cache.data.data = { ...res.data, id };
          return cache;
        },
      }
    }
  });
  return response.data;
}

export const updateVinyl = async (id: string, data: Vinyl): Promise<Vinyl> => {
  const response = await service.put(`/vinyls/${id}`, data, {
    // @ts-ignore
    cache: {
      update: {
        [CACHE_KEYS.LIST_VINYLS]: (cache: CachedStorageValue) => {
          if (cache.state !== 'cached') return 'ignore';
          // @ts-ignore
          cache.data.data = cache.data.data.map(
            (v: Vinyl) => v.id === id ? { ...v, ...data } : v
          );

          return cache;
        },
        [CACHE_KEYS.vinyl(id)]: (cache: CachedStorageValue) => {
          if (cache.state !== 'cached') return 'ignore';
          // @ts-ignore
          cache.data.data = { ...cache.data.data, ...data };
          return cache;
        },
      }
    }
  });
  return response.data;
}

export const deleteVinyl = async (id: string) => {
  return service.delete(`/vinyls/${id}`, {
    // @ts-ignore
    cache: {
      update: {
        [CACHE_KEYS.LIST_VINYLS]: (cache: CachedStorageValue) => {
          if (cache.state !== 'cached') return 'ignore';
          // @ts-ignore
          cache.data.data = cache.data.data.filter((p: any) => p.id !== id);

          return cache;
        }
      }
    }
  });
}

export const searchVinyls = async (term: string) : Promise<DiscogsVinyl[]> => {
  const response = await service.get(`vinyls/search`, {
    params: { term },
    // @ts-ignore
    cache: { update: { [CACHE_KEYS.ME]: 'delete' } }
  });
  return response.data;
}

export const getDiscogsVinyl = async (releaseId: string) : Promise<Vinyl | undefined> => {
  try {
    const response = await service.get(`vinyls/release/${releaseId}`);
    return response.data;
  } catch (e) {
    console.error(e);
  }
}

export const getVinylActivity = async () : Promise<VinylPlay[]> => {
  try {
    // @ts-ignore
    const response = await service.get('/vinyls/activity', { id: CACHE_KEYS.LIST_PLAYS });
    return response.data;
  } catch (e) {
    console.error(e);
    throw e;
  }
}

export const getVinylPlays = async (id: string) : Promise<VinylPlay[]> => {
  try {
    // @ts-ignore
    const response = await service.get(`/vinyls/${id}/plays`, { id: CACHE_KEYS.vinylPlays(id) });
    return response.data.plays;
  } catch (e) {
    console.error(e);
    throw e;
  }
}

export const playVinyl = async (id: string, data: { sides: number[] }) => {
  await service.post(`/vinyls/${id}/plays`, data, {
    // @ts-ignore
    cache: {
      update: {
        [CACHE_KEYS.LIST_PLAYS]: (cache: CachedStorageValue, playResponse: CacheAxiosResponse) => {
          if (cache.state !== 'cached') return 'ignore';
          cache.data.data = [playResponse.data].concat(cache.data.data);

          return cache;
        },
        [CACHE_KEYS.vinylPlays(id)]: (cache: CachedStorageValue, playResponse: CacheAxiosResponse) => {
          if (cache.state !== 'cached') return 'ignore';
          // @ts-ignore
          cache.data.data.plays = [playResponse.data].concat(cache.data.data.plays);

          return cache;
        },
      }
    }
  });
}

export const deleteVinylPlay = async (vinylId: string, playId: string) => {
  await service.delete(`/vinyls/${vinylId}/plays/${playId}`, {
    // @ts-ignore
    cache: {
      update: {
        [CACHE_KEYS.LIST_PLAYS]: (cache: CachedStorageValue) => {
          if (cache.state !== 'cached') return 'ignore';
          // @ts-ignore
          cache.data.data = cache.data.data.filter((p: any) => p.playId !== playId);

          return cache;
        },
        [CACHE_KEYS.vinylPlays(vinylId)]: (cache: CachedStorageValue) => {
          if (cache.state !== 'cached') return 'ignore';
          // @ts-ignore
          cache.data.data.plays = cache.data.data.plays.filter((p: any) => p.playId !== playId);

          return cache;
        }
      }
    }
  });
}
