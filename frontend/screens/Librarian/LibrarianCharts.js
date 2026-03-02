import { View, Dimensions } from 'react-native';
import { Card, useTheme } from 'react-native-paper';
import { LineChart, BarChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

const LibrarianCharts = ({ data, period }) => {
  const theme = useTheme();

  const getChartData = (items, labelKey, valueKey) => {
    if (!items || items.length === 0) return { labels: [], data: [] };
    
    const limitedItems = items.slice(0, 6); 
    return {
      labels: limitedItems.map(i => i[labelKey]),
      datasets: [{ data: limitedItems.map(i => i[valueKey]) }]
    };
  };

  const accessTrendData = getChartData(data.access.counts, 'period', 'count');

  const topBorrowedData = getChartData(data.borrow.top_materials, 'title', 'count');

  const chartConfig = {
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    color: (opacity = 1) => `rgba(98, 0, 238, ${opacity})`, 
    strokeWidth: 2,
    barPercentage: 0.7,
    decimalPlaces: 0,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  };

  return (
    <View>
      {accessTrendData.labels.length > 0 && (
        <Card style={{ marginVertical: 10, padding: 10 }}>
          <Card.Title 
            title="Access Trends" 
            subtitle={`Traffic over selected ${period}(s)`} 
          />
          <Card.Content>
            <LineChart
              data={accessTrendData}
              width={screenWidth - 60}
              height={220}
              chartConfig={chartConfig}
              bezier 
              style={{ marginVertical: 8, borderRadius: 16 }}
            />
          </Card.Content>
        </Card>
      )}

      {topBorrowedData.labels.length > 0 && (
        <Card style={{ marginVertical: 10, padding: 10 }}>
          <Card.Title 
            title="Most Borrowed" 
            subtitle="Top performing materials" 
          />
          <Card.Content>
            <BarChart
              data={topBorrowedData}
              width={screenWidth - 60}
              height={250}
              yAxisLabel=""
              chartConfig={{
                ...chartConfig,
                propsForLabels: { fontSize: 10 },
              }}
              verticalLabelRotation={30} 
              fromZero
            />
          </Card.Content>
        </Card>
      )}
    </View>
  );
};

export default LibrarianCharts;