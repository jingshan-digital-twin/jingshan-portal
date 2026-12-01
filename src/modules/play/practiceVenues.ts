interface PracticeVenue {
  address: string
  courts: string
  coords: [number, number]
  landmark?: string
}

// 文旅服务机构台账。地图使用 GCJ-02，地址参照点单独标明。
export const practiceVenues: Partial<Record<string, PracticeVenue>> = {
  '优羿网球俱乐部': { address: '京山市滴水寺路8号（原国宝桥米院内）', courts: '2片硬地网球场', coords: [31.034792, 113.139317] },
  '文峰网球俱乐部': { address: '温泉街道文峰网球主题公园（文峰东路29号）', courts: '2片硬地网球场', coords: [31.027646, 113.148617] },
  '乐在网球俱乐部': { address: '新市街道八里途社区新阳二路23号', courts: '1片硬地网球场', coords: [31.010634, 113.143716] },
  '方圆网球学练馆': { address: '申公路建材摩尔城5号楼三楼', courts: '2片硬地网球场', coords: [31.018548, 113.131294] },
  '凯途网球俱乐部': { address: '京山市京山经济开发区金环湾', courts: '2片硬地网球场', coords: [31.018785, 113.133889], landmark: '金环湾花苑（位置参照）' },
}
