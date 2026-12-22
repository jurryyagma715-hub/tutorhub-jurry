import * as ImagePicker from 'expo-image-picker';

/**
 * Wrappers around expo-image-picker. They return a plain result object so the
 * Profile screen can show the right message and never treats a cancelled pick
 * as an error.
 */

export type PhotoPickResult =
  | { status: 'selected'; uri: string }
  | { status: 'cancelled' }
  | { status: 'denied'; canAskAgain: boolean }
  | { status: 'error'; message: string };

const CROP_OPTIONS = {
  allowsEditing: true,
  aspect: [1, 1] as [number, number],
  quality: 0.7,
};

function fromResult(result: ImagePicker.ImagePickerResult): PhotoPickResult {
  if (result.canceled) {
    return { status: 'cancelled' };
  }

  const asset = result.assets[0];

  if (asset === undefined || asset.uri.length === 0) {
    return { status: 'error', message: 'The photo could not be read. Try another image.' };
  }

  return { status: 'selected', uri: asset.uri };
}

/** Opens the gallery and lets the student crop the photo to a square. */
export async function pickPhotoFromLibrary(): Promise<PhotoPickResult> {
  try {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      return { status: 'denied', canAskAgain: permission.canAskAgain };
    }

    return fromResult(
      await ImagePicker.launchImageLibraryAsync({
        ...CROP_OPTIONS,
        mediaTypes: ['images'],
      }),
    );
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Could not open your gallery.',
    };
  }
}

/** Opens the camera. The permission prompt only appears when this is called. */
export async function takePhotoWithCamera(): Promise<PhotoPickResult> {
  try {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      return { status: 'denied', canAskAgain: permission.canAskAgain };
    }

    return fromResult(
      await ImagePicker.launchCameraAsync({
        ...CROP_OPTIONS,
        mediaTypes: ['images'],
      }),
    );
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Could not open the camera.',
    };
  }
}
