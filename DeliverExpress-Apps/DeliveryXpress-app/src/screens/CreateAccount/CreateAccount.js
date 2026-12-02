import React, { useLayoutEffect, useState } from 'react'
import { View, Image, TouchableOpacity, Dimensions, Modal, TextInput } from 'react-native'
import { FontAwesome } from '@expo/vector-icons'
import styles from './styles'
import FdGoogleBtn from '../../ui/FdSocialBtn/FdGoogleBtn/FdGoogleBtn'
import FdEmailBtn from '../../ui/FdSocialBtn/FdEmailBtn/FdEmailBtn'
import Spinner from '../../components/Spinner/Spinner'
import * as AppleAuthentication from 'expo-apple-authentication'
import TextDefault from '../../components/Text/TextDefault/TextDefault'
import { useCreateAccount } from './useCreateAccount'
import { useTranslation } from 'react-i18next'
import { scale } from '../../utils/scaling'
import { alignment } from '../../utils/alignment'
const { height } = Dimensions.get('window')

const CreateAccount = (props) => {
  const {
    enableApple,
    loginButton,
    loginButtonSetter,
    loading,
    themeContext,
    currentTheme,
    mutateLogin,
    navigateToLogin,
    navigation,
    signIn,
    googlePickerVisible,
    setGooglePickerVisible,
    signInWithGoogleAccount,
    //user
  } = useCreateAccount()
  const [customEmail, setCustomEmail] = useState('')
  const [customName, setCustomName] = useState('')
  const presetAccounts = [
    { name: 'Ankit Sharma', email: 'ankitask46@gmail.com' },
    { name: 'Alex Morgan (Demo)', email: 'demo@deliverxpress.com' }
  ]
  const { t } = useTranslation()
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: null,
      headerLeft: null,
      title: t(''),
      headerTransparent: true,
      headerTitleAlign: 'center'
    })
  }, [navigation])
  function renderAppleAction() {
    if (loading && loginButton === 'Apple') {
      return (
        <View style={styles(currentTheme).buttonBackground}>
          <Spinner backColor='transparent' spinnerColor={currentTheme.main} />
        </View>
      )
    }
    return (
      <AppleAuthentication.AppleAuthenticationButton
        buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
        buttonStyle={
          themeContext.ThemeValue === 'Dark'
            ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
            : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
        }
        cornerRadius={scale(20)}
        style={styles().appleBtn}
        onPress={async () => {
          try {
            const credential = await AppleAuthentication.signInAsync({
              requestedScopes: [
                AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
                AppleAuthentication.AppleAuthenticationScope.EMAIL
              ]
            })
            const name = credential.fullName?.givenName
              ? credential.fullName?.givenName +
                ' ' +
                credential.fullName?.familyName
              : ''
            const user = {
              appleId: credential.user,
              phone: '',
              email: credential.email,
              password: '',
              name: name,
              picture: '',
              type: 'apple'
            }
            mutateLogin(user)
            loginButtonSetter('Apple')
            // signed in
          } catch (e) {
            if (e.code === 'ERR_CANCELLED') {
              // handle that the user canceled the sign-in flow
              loginButtonSetter(null)
            } else {
              // handle other errors
              loginButtonSetter(null)
            }
          }
        }}
      />
    )
  }

  function renderGoogleAction() {
    return (
      <FdGoogleBtn
        loadingIcon={loading && loginButton === 'Google'}
        onPressIn={() => {
          loginButtonSetter('Google')
        }}
        disabled={loading && loginButton === 'Google'}
        onPress={async () => {
          try {
            await signIn()
          } catch (error) {
            console.error('Google sign-in error:', error)
          }
        }}
      />
    )
  }

  function renderEmailAction() {
    return (
      <FdEmailBtn
        loadingIcon={loading && loginButton === 'Email'}
        onPress={() => {
          loginButtonSetter('Email')
          // eslint-disable-next-line no-unused-expressions
          navigateToLogin()
        }}
      />
    )
  }

  return (
    <View style={styles().container}>
      <View style={styles().image}>
        <Image
          source={require('../../assets/images/loginHeader.png')}
          resizeMode='cover'
          style={styles().image1}
        />
      </View>
      <View style={[styles(currentTheme).subContainer]}>
        <View style={[styles().signupContainer]}>
          <View
            style={{
              width: '90%',
              alignSelf: 'center',
              marginBottom: scale(10)
            }}
          >
            <TextDefault
              H4
              bolder
              textColor={currentTheme.newFontcolor}
              style={{ marginBottom: scale(7) }}
            >
              {t('signUporSignIn')}
            </TextDefault>
            <TextDefault textColor={currentTheme.newFontcolor}>
              {t('signUpDiscount')}
            </TextDefault>
          </View>

          <View style={{ marginBottom: scale(5) }}>{renderGoogleAction()}</View>
          {enableApple && (
            <View style={{ marginBottom: scale(5) }}>
              {renderAppleAction()}
            </View>
          )}
          <View style={{ marginBottom: scale(5) }}>{renderEmailAction()}</View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={styles(currentTheme).line} />
            <View style={{ marginBottom: scale(5) }}>
              <TextDefault
                H4
                bolder
                textColor={currentTheme.newFontcolor}
                style={{ width: 50, textAlign: 'center' }}
              >
                {t('or')}
              </TextDefault>
            </View>
            <View style={styles(currentTheme).line} />
          </View>
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles(currentTheme).guestButton}
            onPress={() => {
              navigation.navigate('Main')
            }}
          >
            {props.loadingIcon ? (
              <Spinner
                backColor='rgba(0,0,0,0.1)'
                spinnerColor={currentTheme.main}
              />
            ) : (
              <>
                <TextDefault
                  H4
                  textColor={currentTheme.newFontcolor}
                  style={alignment.MLsmall}
                  bold
                >
                  {t('continueAsGuest')}
                </TextDefault>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <Modal
        visible={googlePickerVisible}
        transparent
        animationType='slide'
        onRequestClose={() => {
          setGooglePickerVisible(false)
          loginButtonSetter(null)
        }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.65)',
            justifyContent: 'flex-end'
          }}
        >
          <View
            style={{
              backgroundColor: currentTheme.newheaderBG,
              borderTopLeftRadius: scale(20),
              borderTopRightRadius: scale(20),
              padding: scale(20),
              gap: scale(12)
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: scale(10) }}>
              <FontAwesome name='google' size={scale(20)} color={currentTheme.main} />
              <TextDefault H4 bolder textColor={currentTheme.newFontcolor}>
                Choose a Google Account
              </TextDefault>
            </View>
            {presetAccounts.map((acc) => (
              <TouchableOpacity
                key={acc.email}
                onPress={() => signInWithGoogleAccount(acc)}
                style={{
                  padding: scale(12),
                  borderRadius: scale(10),
                  borderWidth: 1,
                  borderColor: currentTheme.borderColor || '#444',
                  backgroundColor: currentTheme.themeBackground
                }}
              >
                <TextDefault bold textColor={currentTheme.newFontcolor}>
                  {acc.name}
                </TextDefault>
                <TextDefault small textColor={currentTheme.fontSecondColor}>
                  {acc.email}
                </TextDefault>
              </TouchableOpacity>
            ))}
            <View style={{ gap: scale(8), marginTop: scale(4) }}>
              <TextDefault small bold textColor={currentTheme.fontSecondColor}>
                Or use another Google email
              </TextDefault>
              <TextInput
                value={customName}
                onChangeText={setCustomName}
                placeholder='Full Name'
                placeholderTextColor={currentTheme.fontSecondColor}
                style={{
                  borderWidth: 1,
                  borderColor: currentTheme.borderColor || '#444',
                  borderRadius: scale(8),
                  paddingHorizontal: scale(12),
                  paddingVertical: scale(8),
                  color: currentTheme.newFontcolor
                }}
              />
              <TextInput
                value={customEmail}
                onChangeText={setCustomEmail}
                placeholder='yourname@gmail.com'
                keyboardType='email-address'
                autoCapitalize='none'
                placeholderTextColor={currentTheme.fontSecondColor}
                style={{
                  borderWidth: 1,
                  borderColor: currentTheme.borderColor || '#444',
                  borderRadius: scale(8),
                  paddingHorizontal: scale(12),
                  paddingVertical: scale(8),
                  color: currentTheme.newFontcolor
                }}
              />
              <TouchableOpacity
                disabled={!customEmail.includes('@')}
                onPress={() =>
                  signInWithGoogleAccount({
                    email: customEmail,
                    name: customName || customEmail.split('@')[0]
                  })
                }
                style={{
                  backgroundColor: customEmail.includes('@') ? currentTheme.main : '#666',
                  borderRadius: scale(10),
                  paddingVertical: scale(12),
                  alignItems: 'center'
                }}
              >
                <TextDefault bold textColor='#fff'>
                  Continue
                </TextDefault>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={() => {
                setGooglePickerVisible(false)
                loginButtonSetter(null)
              }}
              style={{ alignItems: 'center', paddingVertical: scale(8) }}
            >
              <TextDefault textColor={currentTheme.fontSecondColor}>Cancel</TextDefault>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  )
}
export default CreateAccount
