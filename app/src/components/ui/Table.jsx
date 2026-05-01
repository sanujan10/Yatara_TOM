import React from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
import { spacing, typography, colors, borderRadius } from '../../styles/theme';

const Table = ({ columns, data, onRowPress, keyExtractor = (item) => item.id }) => {
  const renderRow = ({ item }) => (
    <View style={styles.row}>
      {columns.map((column) => (
        <View key={column.key} style={[styles.cell, { flex: column.flex || 1 }]}>
          <Text
            style={[
              styles.cellText,
              column.textAlign && { textAlign: column.textAlign },
            ]}
            numberOfLines={2}
          >
            {column.render ? column.render(item) : item[column.key]}
          </Text>
        </View>
      ))}
    </View>
  );

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={styles.container}>
        <View style={styles.header}>
          {columns.map((column) => (
            <View key={column.key} style={[styles.headerCell, { flex: column.flex || 1 }]}>
              <Text style={styles.headerText}>{column.label}</Text>
            </View>
          ))}
        </View>
        <FlatList
          data={data}
          renderItem={renderRow}
          keyExtractor={keyExtractor}
          scrollEnabled={false}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surfaceStrong,
    borderWidth: 1,
    borderColor: colors.gray[300],
  },
  header: {
    flexDirection: 'row',
    backgroundColor: 'rgba(6, 78, 59, 0.88)',
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[300],
  },
  headerCell: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    justifyContent: 'center',
  },
  headerText: {
    ...typography.bodySm,
    fontWeight: '600',
    color: colors.gray[50],
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[300],
  },
  cell: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    justifyContent: 'center',
  },
  cellText: {
    ...typography.bodySm,
    color: colors.gray[600],
  },
});

export default Table;
