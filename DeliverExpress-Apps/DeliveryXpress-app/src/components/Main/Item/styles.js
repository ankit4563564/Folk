import { verticalScale, scale } from '../../../utils/scaling'
import { alignment } from '../../../utils/alignment'
import { StyleSheet } from 'react-native'

const styles = (props = null) =>
  StyleSheet.create({
    mainContainer: {
      width: '100%',
      alignItems: 'center',
    
    },
    restaurantContainer: {
      backgroundColor: props != null ? props.newheaderBG : 'white',
      borderColor: props != null ? props.borderColor : '#E2E8F0',
      borderWidth: scale(1),
      borderRadius: scale(18),
      height: scale(280),
      width: '99%',
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 4,

      ...alignment.MBsmall
    },
    imageContainer: {
      position: 'relative',
      zIndex: 1,
      alignItems: 'center',
      width: '100%',
      height: '68%'
    },
    img: {
      width: '100%',
      height: '100%',

      borderTopLeftRadius: scale(17),
      borderTopRightRadius: scale(17)
    },
    overlayRestaurantContainer: {
      position: 'absolute',
      justifyContent: 'space-between',
      top: 0,
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      width: '100%'
    },
    favOverlay: {
      position: 'absolute',
      top: 10,
      right: 12,
      width: scale(30),
      height: scale(30),
      borderRadius: scale(15),
      backgroundColor: props != null ? props.white : 'white',
      zIndex: 1,
      justifyContent: 'center',
      alignItems: 'center'
    },
    deliveryRestaurantOverlay: {
      position: 'absolute',
      bottom: 12,
      left: 12,
      paddingHorizontal: scale(10),
      height: scale(26),
      borderRadius: scale(13),
      backgroundColor: 'rgba(15, 23, 42, 0.85)',
      zIndex: 1,
      justifyContent: 'center',
      alignItems: 'center'
    },
    aboutRestaurant: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'flex-end'
    },
    descriptionContainer: {
      width: '100%',
      padding: scale(12)
    },
    offerCategoty: {
      ...alignment.MTxSmall,
      ...alignment.MBxSmall
    },
    priceRestaurant: {
      alignItems: 'center',
      flexDirection: 'row'
    },
    verticalLine: {
      height: '60%',
      borderRightWidth: StyleSheet.hairlineWidth,
      borderRightColor: props != null ? props.horizontalLine : 'black',
      opacity: 0.6,
      ...alignment.MLxSmall,
      ...alignment.MRxSmall
    },
    featureOverlay: {
      height: '90%',
      position: 'absolute',
      left: 0,
      top: 10,
      backgroundColor: 'rgba(0, 0, 0, 0)'
    },
    featureText: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
      backgroundColor: props != null ? props.tagColor : 'black'
    }
  })
export default styles
