import type { LocationAction, SavedLocation } from '../types/weather';

export function locationsReducer(state: SavedLocation[], action: LocationAction): SavedLocation[] {
  switch (action.type) {
    case 'ADD_LOCATION': {
      const exists = state.some((item) => item.id === action.payload.id);
      if (exists) {
        return state.map((item) => (item.id === action.payload.id ? action.payload : item));
      }
      return [action.payload, ...state];
    }

    case 'REMOVE_LOCATION': {
      return state.filter((item) => item.id !== action.payload.id);
    }

    case 'FETCH_START': {
      return state.map((item) =>
        item.id === action.payload.id ? { ...item, status: 'loading', error: undefined } : item,
      );
    }

    case 'FETCH_SUCCESS': {
      return state.map((item) =>
        item.id === action.payload.id
          ? {
              ...item,
              status: 'success',
              weather: action.payload.weather,
              error: undefined,
            }
          : item,
      );
    }

    case 'FETCH_ERROR': {
      return state.map((item) =>
        item.id === action.payload.id
          ? { ...item, status: 'error', error: action.payload.error }
          : item,
      );
    }

    default: {
      return state;
    }
  }
}
