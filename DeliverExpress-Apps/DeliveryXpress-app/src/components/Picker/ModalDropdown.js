import React, { useContext, useState, useMemo } from 'react'
import {
  View,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  TouchableWithoutFeedback,
  TextInput,
  ActivityIndicator
} from 'react-native'
import { Feather, Entypo } from '@expo/vector-icons'
import TextDefault from '../Text/TextDefault/TextDefault'
import { scale } from '../../utils/scaling'
import { LocationContext } from '../../context/Location'
import { useTranslation } from 'react-i18next'

const ModalDropdown = ({ theme, visible, onItemPress, onClose }) => {
  const { t } = useTranslation()
  const { cities, loadingCities } = useContext(LocationContext)
  const [searchText, setSearchText] = useState('')

  const filteredCities = useMemo(() => {
    const query = searchText.trim().toLowerCase()
    if (!query) return cities
    return cities.filter((c) => c.name?.toLowerCase().includes(query))
  }, [cities, searchText])

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item(theme)}
      onPress={() => {
        setSearchText('')
        onItemPress(item)
      }}>
      <TextDefault H5 bold textColor={theme.color7}>
        {item.name}
      </TextDefault>
      <Entypo name="chevron-right" size={24} color={theme.newIconColor} />
    </TouchableOpacity>
  )

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      backdropOpacity={1}
      transparent={true}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay} />
      </TouchableWithoutFeedback>
      <View style={styles.modalContainer(theme)}>
        <View style={styles.header}>
          <TextDefault textColor={theme.gray900} H3 bolder>
            {t('exploreCities')}
          </TextDefault>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Feather name="x-circle" size={30} color={theme.newIconColor} />
          </TouchableOpacity>
        </View>
        <View style={styles.searchBox(theme)}>
          <Feather name="search" size={18} color={theme.gray500 || '#888'} />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder={t('search') || 'Search city...'}
            placeholderTextColor={theme.gray500 || '#888'}
            style={styles.searchInput(theme)}
          />
          {searchText ? (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Feather name="x" size={18} color={theme.newIconColor} />
            </TouchableOpacity>
          ) : null}
        </View>
        {loadingCities && (!cities || cities.length === 0) ? (
          <View style={styles.emptyState}>
            <ActivityIndicator size="large" color={theme.primary || '#F72C5B'} />
          </View>
        ) : (
          <FlatList
            data={filteredCities}
            renderItem={renderItem}
            keyExtractor={(item, index) => (item.id != null ? item.id.toString() : String(index))}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={30}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <TextDefault textColor={theme.color7} center>
                  No cities found
                </TextDefault>
              </View>
            }
          />
        )}
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    height: '20%',
    backgroundColor: 'rgba(0, 0, 0, 0.8)'
  },
  modalContainer: theme => ({
    flex: 1,
    justifyContent: 'flex-start',
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    backgroundColor: theme.newheaderBG,
    borderColor: 'gray',
    borderWidth: scale(1),
    marginTop: scale(-20)
  }),
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: scale(20),
    marginLeft: scale(12),
    marginRight: scale(8),
    marginBottom: scale(10)
  },
  searchBox: theme => ({
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: scale(12),
    marginBottom: scale(10),
    paddingHorizontal: scale(12),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: '#666',
    backgroundColor: theme.themeBackground
  }),
  searchInput: theme => ({
    flex: 1,
    paddingVertical: scale(8),
    paddingHorizontal: scale(8),
    color: theme.newFontcolor
  }),
  emptyState: {
    padding: scale(24),
    alignItems: 'center',
    justifyContent: 'center'
  },
  closeButton: {
    alignSelf: 'flex-end',
    margin: scale(10)
  },
  item: theme => ({
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: theme.newheaderBG,
    borderBottomWidth: scale(1),
    borderBottomColor: '#ccc'
  })
})

export default ModalDropdown
