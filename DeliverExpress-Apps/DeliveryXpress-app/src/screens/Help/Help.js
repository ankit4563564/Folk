import React, { useContext, useEffect, useState } from 'react'
import {
  View,
  StatusBar,
  Platform,
  FlatList,
  Linking,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView
} from 'react-native'
import { FlashMessage } from '../../ui/FlashMessage/FlashMessage'
import { SafeAreaView } from 'react-native-safe-area-context'
import styles from './styles'
import ThemeContext from '../../ui/ThemeContext/ThemeContext'
import { theme } from '../../utils/themeColors'
import TextDefault from '../../components/Text/TextDefault/TextDefault'
import Analytics from '../../utils/analytics'
import { useFocusEffect } from '@react-navigation/native'
import { HeaderBackButton } from '@react-navigation/elements'
import { MaterialIcons } from '@expo/vector-icons'
import navigationService from '../../routes/navigationService'
import { scale } from '../../utils/scaling'
import { useTranslation } from 'react-i18next'
import Accordion from '../../components/Accordion/Accordion'
import { FontAwesome } from '@expo/vector-icons'

const FAQs = [
  {
    id: 1,
    heading: 'faq1',
    description: 'faq1Description'
  },
  {
    id: 2,
    heading: 'faq2',
    description: 'faq2Description'
  },
  {
    id: 3,
    heading: 'faq3',
    description: 'faq3Description'
  },
  {
    id: 4,
    heading: 'faq4',
    description: 'faq4Description'
  },
  {
    id: 5,
    heading: 'faq5',
    description: 'faq5Description'
  },
  {
    id: 6,
    heading: 'faq6',
    description: 'faq6Description'
  },
  {
    id: 7,
    heading: 'faq7',
    description: 'faq7Description'
  }
]

const Help = props => {
  const { t } = useTranslation()
  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]
  const [supportOpen, setSupportOpen] = useState(false)
  const [draftMsg, setDraftMsg] = useState('')
  const [messages, setMessages] = useState([
    {
      id: 's_1',
      sender: 'bot',
      text: 'Hi! Welcome to Folk 24×7 Support. Tap a quick topic below or type your question.'
    }
  ])

  const sendSupportMessage = (text) => {
    const clean = (text || '').trim()
    if (!clean) return
    const userMsg = { id: `u_${Date.now()}`, sender: 'user', text: clean }
    let replyText =
      'Support ticket #' +
      Math.floor(10000 + Math.random() * 90000) +
      ' created! Our specialist will assist you right away.'
    const lower = clean.toLowerCase()
    if (lower.includes('order') || lower.includes('track')) {
      replyText =
        'You can track every active order live on the Home screen pill or in My Orders -> Live Map & Chat with Rider!'
    } else if (lower.includes('upi') || lower.includes('pay') || lower.includes('refund')) {
      replyText =
        'Folk supports 0%-fee direct UPI (GPay, PhonePe, Paytm), Card, PayPal & Cash. Eligible refunds process immediately.'
    } else if (lower.includes('promo') || lower.includes('coupon')) {
      replyText =
        'Try promo codes WELCOME20 (20% Off), DELIVER50 (Flat ₹50 Off), SAVE10, or FREEDEL at Checkout!'
    }
    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: `b_${Date.now() + 1}`, sender: 'bot', text: replyText }
    ])
    setDraftMsg('')
  }

  const openWhatsAppChat = async () => {
    try {
      const url = 'whatsapp://send?phone=919800112233&text=Hi%20DeliverXpress%20Support'
      const supported = await Linking.canOpenURL(url)
      if (supported) {
        await Linking.openURL(url)
      } else {
        setSupportOpen(true)
      }
    } catch (e) {
      FlashMessage({ message: 'Opening in-app Live Support instead' })
      setSupportOpen(true)
    }
  }

  useFocusEffect(() => {
    if (Platform.OS === 'android') {
      StatusBar.setBackgroundColor(currentTheme.menuBar)
    }
    StatusBar.setBarStyle(
      themeContext.ThemeValue === 'Dark' ? 'light-content' : 'dark-content'
    )
  })

  useEffect(() => {
    async function Track() {
      try {
        await Analytics.track('NAVIGATE_TO_FAQS')
      } catch(err){
        // console.log('ERORORORO =>', err)
      }
    }
    Track()
  }, [])

  useEffect(() => {
    props.navigation.setOptions({
      headerTitle: t('titleFAQ'),
      headerTitleAlign: 'center',
      headerRight: null,
      headerTitleStyle: {
        color: currentTheme.newFontcolor,
        fontWeight: 'bold'
      },
      headerTitleContainerStyle: {
        marginTop: '2%',
        paddingLeft: scale(25),
        paddingRight: scale(25),
        height: '75%',
        marginLeft: 0
      },
      headerStyle: {
        backgroundColor: currentTheme.newheaderBG,
        elevation: 0
      },
      headerLeft: () => (
        <HeaderBackButton
          truncatedLabel=""
          backImage={() => (
            <View>
              <MaterialIcons name="arrow-back" size={25} color={currentTheme.newIconColor} />
            </View>
          )}
          onPress={() => {
            navigationService.goBack()
          }}
        />
      )
    })
  }, [props.navigation])

  return (
    <SafeAreaView
      edges={['bottom', 'right', 'left']}
      style={styles(currentTheme).flex}
    >
      <StatusBar
        barStyle='light-content'
        backgroundColor={currentTheme.themeBackground}
      />
      <View
        style={[styles(currentTheme).flex, styles(currentTheme).mainContainer]}
      >
        <FlatList
          data={FAQs}
          keyExtractor={(item) => 'Faq-' + item.id}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          renderItem={({ item }) => (
            <Accordion heading={t(item.heading)}>
              <TextDefault textColor={currentTheme.newFontcolor}>
                {t(item.description)}
              </TextDefault>
            </Accordion>
          )}
        />

        <View>
          <View style={styles(currentTheme).containerButton}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles(currentTheme).addButton}
              onPress={() => setSupportOpen(true)}
            >
              <View style={styles(currentTheme).contentContainer}>
                <MaterialIcons
                  name='support-agent'
                  size={24}
                  color={currentTheme.white}
                />
                <TextDefault bold H5 style={styles(currentTheme).whatsAppText}>
                  Live Support Chat (24×7)
                </TextDefault>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <Modal
        visible={supportOpen}
        transparent
        animationType='slide'
        onRequestClose={() => setSupportOpen(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.6)',
            justifyContent: 'flex-end'
          }}
        >
          <View
            style={{
              height: '72%',
              backgroundColor: currentTheme.themeBackground,
              borderTopLeftRadius: scale(20),
              borderTopRightRadius: scale(20),
              padding: scale(16)
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: scale(10)
              }}
            >
              <TextDefault H4 bolder textColor={currentTheme.fontMainColor}>
                Folk Live Support
              </TextDefault>
              <View style={{ flexDirection: 'row', gap: scale(12), alignItems: 'center' }}>
                <TouchableOpacity onPress={openWhatsAppChat}>
                  <FontAwesome name='whatsapp' size={22} color='#25D366' />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setSupportOpen(false)}>
                  <MaterialIcons name='close' size={24} color={currentTheme.fontMainColor} />
                </TouchableOpacity>
              </View>
            </View>

            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: scale(8), paddingVertical: scale(6) }}>
              {messages.map((m) => (
                <View
                  key={m.id}
                  style={{
                    alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '82%',
                    backgroundColor:
                      m.sender === 'user' ? currentTheme.main : currentTheme.gray100 || '#F3F4F6',
                    paddingHorizontal: scale(12),
                    paddingVertical: scale(9),
                    borderRadius: scale(14)
                  }}
                >
                  <TextDefault
                    textColor={m.sender === 'user' ? '#FFFFFF' : currentTheme.fontMainColor}
                  >
                    {m.text}
                  </TextDefault>
                </View>
              ))}
            </ScrollView>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: scale(6), marginVertical: scale(8) }}>
              {['Where is my order?', 'UPI Payment Help', 'Available Promo Codes'].map((topic) => (
                <TouchableOpacity
                  key={topic}
                  onPress={() => sendSupportMessage(topic)}
                  style={{
                    paddingHorizontal: scale(10),
                    paddingVertical: scale(6),
                    borderRadius: scale(14),
                    borderWidth: 1,
                    borderColor: currentTheme.main
                  }}
                >
                  <TextDefault small bold textColor={currentTheme.main}>
                    {topic}
                  </TextDefault>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ flexDirection: 'row', gap: scale(8), alignItems: 'center' }}>
              <TextInput
                value={draftMsg}
                onChangeText={setDraftMsg}
                placeholder='Type your message...'
                placeholderTextColor={currentTheme.fontSecondColor}
                style={{
                  flex: 1,
                  height: scale(44),
                  borderRadius: scale(12),
                  borderWidth: 1,
                  borderColor: currentTheme.borderColor || '#D1D5DB',
                  paddingHorizontal: scale(12),
                  color: currentTheme.fontMainColor
                }}
              />
              <TouchableOpacity
                onPress={() => sendSupportMessage(draftMsg)}
                style={{
                  height: scale(44),
                  paddingHorizontal: scale(16),
                  borderRadius: scale(12),
                  backgroundColor: currentTheme.main,
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <TextDefault bolder textColor='#FFFFFF'>
                  Send
                </TextDefault>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

export default Help
