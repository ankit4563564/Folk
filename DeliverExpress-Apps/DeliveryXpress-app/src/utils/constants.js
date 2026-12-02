import { Image } from 'react-native'

export const IMAGE_LINK =
  Image.resolveAssetSource(require('../assets/images/foodPlaceholder.jpeg'))
    ?.uri || ''
