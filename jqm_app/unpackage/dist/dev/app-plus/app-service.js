if (typeof Promise !== "undefined" && !Promise.prototype.finally) {
  Promise.prototype.finally = function(callback) {
    const promise = this.constructor;
    return this.then(
      (value) => promise.resolve(callback()).then(() => value),
      (reason) => promise.resolve(callback()).then(() => {
        throw reason;
      })
    );
  };
}
;
if (typeof uni !== "undefined" && uni && uni.requireGlobal) {
  const global2 = uni.requireGlobal();
  ArrayBuffer = global2.ArrayBuffer;
  Int8Array = global2.Int8Array;
  Uint8Array = global2.Uint8Array;
  Uint8ClampedArray = global2.Uint8ClampedArray;
  Int16Array = global2.Int16Array;
  Uint16Array = global2.Uint16Array;
  Int32Array = global2.Int32Array;
  Uint32Array = global2.Uint32Array;
  Float32Array = global2.Float32Array;
  Float64Array = global2.Float64Array;
  BigInt64Array = global2.BigInt64Array;
  BigUint64Array = global2.BigUint64Array;
}
;
if (uni.restoreGlobal) {
  uni.restoreGlobal(Vue, weex, plus, setTimeout, clearTimeout, setInterval, clearInterval);
}
(function(vue) {
  "use strict";
  const _imports_0$8 = "/static/icon/below-menu/live.png";
  const _export_sfc = (sfc, props) => {
    const target = sfc.__vccOpts || sfc;
    for (const [key, val] of props) {
      target[key] = val;
    }
    return target;
  };
  const _sfc_main$t = {
    name: "belowMenu",
    props: {
      current: {
        type: Number,
        default: 0
      }
    },
    computed: {
      activeIndex() {
        return this.current;
      }
    },
    methods: {
      handleClick(idx) {
        this.$emit("change", idx);
      }
    }
  };
  function _sfc_render$s(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "tab-wrap" }, [
      vue.createElementVNode("view", {
        class: "tab-item",
        onClick: _cache[0] || (_cache[0] = ($event) => $options.handleClick(0))
      }, [
        vue.createElementVNode(
          "view",
          {
            class: vue.normalizeClass(["tab-icon", { active: $options.activeIndex === 0 }])
          },
          [
            vue.createElementVNode("image", {
              class: "tab-img",
              src: $options.activeIndex === 0 ? "/static/icon/below-menu/home-active.png" : "/static/icon/below-menu/home.png",
              mode: "aspectFill"
            }, null, 8, ["src"])
          ],
          2
          /* CLASS */
        )
      ]),
      vue.createElementVNode("view", {
        class: "tab-item",
        onClick: _cache[1] || (_cache[1] = ($event) => $options.handleClick(1))
      }, [
        vue.createElementVNode(
          "view",
          {
            class: vue.normalizeClass(["tab-icon", { active: $options.activeIndex === 1 }])
          },
          [
            vue.createElementVNode("image", {
              class: "tab-img",
              src: $options.activeIndex === 1 ? "/static/icon/below-menu/sq-active.png" : "/static/icon/below-menu/sq.png",
              mode: "aspectFill"
            }, null, 8, ["src"])
          ],
          2
          /* CLASS */
        )
      ]),
      vue.createElementVNode("view", {
        class: "tab-item publish-item",
        onClick: _cache[2] || (_cache[2] = ($event) => $options.handleClick(2))
      }, [
        vue.createElementVNode("view", { class: "publish-icon" }, [
          vue.createElementVNode("image", {
            class: "publish-img",
            src: _imports_0$8,
            mode: "aspectFill"
          })
        ])
      ]),
      vue.createElementVNode("view", {
        class: "tab-item",
        onClick: _cache[3] || (_cache[3] = ($event) => $options.handleClick(3))
      }, [
        vue.createElementVNode(
          "view",
          {
            class: vue.normalizeClass(["tab-icon", { active: $options.activeIndex === 3 }])
          },
          [
            vue.createElementVNode("image", {
              class: "tab-img",
              src: $options.activeIndex === 3 ? "/static/icon/below-menu/sc-active.png" : "/static/icon/below-menu/sc.png",
              mode: "aspectFill"
            }, null, 8, ["src"])
          ],
          2
          /* CLASS */
        )
      ]),
      vue.createElementVNode("view", {
        class: "tab-item",
        onClick: _cache[4] || (_cache[4] = ($event) => $options.handleClick(4))
      }, [
        vue.createElementVNode(
          "view",
          {
            class: vue.normalizeClass(["tab-icon", { active: $options.activeIndex === 4 }])
          },
          [
            vue.createElementVNode("image", {
              class: "tab-img",
              src: $options.activeIndex === 4 ? "/static/icon/below-menu/my-active.png" : "/static/icon/below-menu/my.png",
              mode: "aspectFill"
            }, null, 8, ["src"])
          ],
          2
          /* CLASS */
        )
      ])
    ]);
  }
  const PagesComponentBelowMenu = /* @__PURE__ */ _export_sfc(_sfc_main$t, [["render", _sfc_render$s], ["__scopeId", "data-v-4eddcb6f"], ["__file", "D:/jqm-uni-app/jqm_app/pages/component/below-menu.vue"]]);
  const _sfc_main$s = {
    props: {
      imgList: {
        type: Array,
        default: () => []
      }
    },
    data() {
      return {
        showList: [],
        stashList: [],
        draggingId: null,
        touchStartX: 0,
        touchStartY: 0,
        offsetX: 0,
        offsetY: 0,
        timer: null,
        currentIndex: 0
      };
    },
    watch: {
      imgList: {
        handler(val) {
          this.showList = JSON.parse(JSON.stringify(val));
          this.stashList = [];
          this.currentIndex = 0;
          this.clearTimer();
          this.startAutoPlay();
        },
        immediate: true
      }
    },
    onUnload() {
      this.clearTimer();
    },
    methods: {
      // 开启自动轮播
      startAutoPlay() {
        if (this.showList.length <= 1)
          return;
        this.clearTimer();
        this.timer = setInterval(() => {
          this.stashList = [];
          this.currentIndex++;
          if (this.currentIndex >= this.showList.length) {
            this.currentIndex = 0;
          }
        }, 2500);
      },
      clearTimer() {
        if (this.timer) {
          clearInterval(this.timer);
          this.timer = null;
        }
      },
      // 卡片点击：3及以下直接跳转数字人，大于3弹出卡堆
      handleCardClick(item) {
        this.clearTimer();
        if (this.showList.length <= 3) {
          let url = "/pages/web-human/web-human";
          url = "/pages/my-igital-human/my-igital-human";
          uni.navigateTo({
            url
          });
        } else {
          this.onStashAction();
        }
        setTimeout(() => {
          this.startAutoPlay();
        }, 3e3);
      },
      onStashAction() {
        this.stashList = this.stashList.length ? [] : [...this.showList];
      },
      handleWrapClick() {
        this.stashList = [];
      },
      handleTouchStart(e) {
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
        this.draggingId = null;
        this.clearTimer();
      },
      handleTouchMove(e) {
        const dx = e.touches[0].clientX - this.touchStartX;
        const dy = e.touches[0].clientY - this.touchStartY;
        if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
          this.draggingId = true;
        }
      },
      handleTouchEnd() {
        this.draggingId = null;
        setTimeout(() => {
          this.startAutoPlay();
        }, 2e3);
      },
      getCardStyle(idx) {
        const scale = 1;
        const outOffset = 230;
        const realIdx = (idx - this.currentIndex + this.showList.length) % this.showList.length;
        if (realIdx === 0) {
          return {
            transform: `translateX(0rpx) translateY(0rpx) scale(${scale}) rotate(0deg)`,
            zIndex: 10,
            opacity: 1
          };
        }
        if (realIdx === 1) {
          return {
            transform: `translateX(-${outOffset}rpx) translateY(-10rpx) scale(${scale * 0.96}) rotate(-10deg)`,
            zIndex: 9,
            opacity: 1
          };
        }
        if (realIdx === 2) {
          return {
            transform: `translateX(${outOffset}rpx) translateY(-60rpx) scale(${scale * 0.96}) rotate(10deg)`,
            zIndex: 8,
            opacity: 1
          };
        }
        return {
          opacity: 0,
          zIndex: 0
        };
      }
    }
  };
  function _sfc_render$r(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", {
      class: "card-wrap",
      onClick: _cache[4] || (_cache[4] = (...args) => $options.handleWrapClick && $options.handleWrapClick(...args))
    }, [
      vue.createElementVNode(
        "view",
        {
          class: "card-container",
          onTouchstart: _cache[0] || (_cache[0] = vue.withModifiers((...args) => $options.handleTouchStart && $options.handleTouchStart(...args), ["stop"])),
          onTouchmove: _cache[1] || (_cache[1] = vue.withModifiers((...args) => $options.handleTouchMove && $options.handleTouchMove(...args), ["stop"])),
          onTouchend: _cache[2] || (_cache[2] = vue.withModifiers((...args) => $options.handleTouchEnd && $options.handleTouchEnd(...args), ["stop"]))
        },
        [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.showList, (item, idx) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                key: item.id,
                class: vue.normalizeClass(["card-item", {
                  "is-dragging": $data.draggingId === item.id
                }]),
                style: vue.normalizeStyle($options.getCardStyle(idx, item.id)),
                onClick: vue.withModifiers(($event) => $options.handleCardClick(item), ["stop"])
              }, [
                vue.createElementVNode("view", { class: "card-inner" }, [
                  vue.createElementVNode("image", {
                    class: "card-img",
                    src: item.src,
                    mode: "aspectFill"
                  }, null, 8, ["src"]),
                  vue.createElementVNode("view", { class: "card-star" }, [
                    (vue.openBlock(true), vue.createElementBlock(
                      vue.Fragment,
                      null,
                      vue.renderList(item.starCount, (s) => {
                        return vue.openBlock(), vue.createElementBlock("text", { key: s }, "★");
                      }),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ]),
                  !item.owned ? (vue.openBlock(), vue.createElementBlock("view", {
                    key: 0,
                    class: "card-lock-tag"
                  }, "未解锁")) : vue.createCommentVNode("v-if", true),
                  item.owned ? (vue.openBlock(), vue.createElementBlock("view", {
                    key: 1,
                    class: "card-own-tag"
                  }, "已解锁")) : vue.createCommentVNode("v-if", true)
                ])
              ], 14, ["onClick"]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ],
        32
        /* NEED_HYDRATION */
      ),
      $data.showList.length > 0 ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "stash-box"
      }, [
        vue.createElementVNode("view", { class: "stash-track" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.showList, (item, idx) => {
              return vue.openBlock(), vue.createElementBlock(
                "view",
                {
                  key: "stash_" + item.id,
                  class: "stash-card",
                  style: vue.normalizeStyle({ zIndex: $data.showList.length - idx })
                },
                [
                  vue.createElementVNode("image", {
                    class: "stash-img",
                    src: item.src,
                    mode: "aspectFill"
                  }, null, 8, ["src"]),
                  !item.owned ? (vue.openBlock(), vue.createElementBlock("view", {
                    key: 0,
                    class: "stash-lock"
                  }, "🔒")) : vue.createCommentVNode("v-if", true)
                ],
                4
                /* STYLE */
              );
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ]),
        vue.createElementVNode("view", { class: "stash-info" }, [
          vue.createElementVNode("text", { class: "stash-title" }, "卡堆"),
          vue.createElementVNode(
            "text",
            { class: "stash-num" },
            vue.toDisplayString($data.showList.length) + " 张",
            1
            /* TEXT */
          )
        ]),
        vue.createElementVNode("view", {
          class: "stash-action",
          onClick: _cache[3] || (_cache[3] = vue.withModifiers((...args) => $options.onStashAction && $options.onStashAction(...args), ["stop"]))
        }, [
          vue.createElementVNode("text", { class: "stash-arrow" }, "↓")
        ])
      ])) : vue.createCommentVNode("v-if", true)
    ]);
  }
  const PagesComponentCardSwiper = /* @__PURE__ */ _export_sfc(_sfc_main$s, [["render", _sfc_render$r], ["__scopeId", "data-v-21bd4446"], ["__file", "D:/jqm-uni-app/jqm_app/pages/component/card-swiper.vue"]]);
  const _sfc_main$r = {
    props: {
      imgList: {
        type: Array,
        default: () => []
      },
      boxImg: {
        type: String,
        default: "/static/container/background.png"
      },
      lidImg: {
        type: String,
        default: "/static/container/cover.png"
      },
      openDuration: {
        type: Number,
        default: 2800
      }
    },
    data() {
      let jumpUrl = "/pages/web-human/web-human";
      jumpUrl = "/pages/my-igital-human/my-igital-human";
      return {
        allList: [],
        pos: 0,
        showMiniBar: false,
        touchStartX: 0,
        touchStartY: 0,
        touchStartTime: 0,
        dragStartPos: 0,
        scrubbing: false,
        isAnimating: false,
        flyingId: null,
        deleteOffset: 0,
        unitPx: 320,
        speedThreshold: 0.35,
        downThreshold: 120,
        jumpUrl,
        isTabPage: false,
        selectCardIndex: 0,
        snapTimer: null,
        baseCardWidth: 624,
        opening: false,
        openingCardId: null,
        openTimer: null,
        navigating: false
      };
    },
    computed: {
      originFirstThree() {
        return this.imgList.slice(0, 3);
      },
      ownedTotalCount() {
        return this.imgList.filter((item) => item.owned === true).length;
      },
      totalLen() {
        return this.allList.length;
      },
      focusCardIdx() {
        const len = this.totalLen;
        if (len === 0)
          return 0;
        let idx = Math.round(this.pos);
        idx = Math.max(0, Math.min(len - 1, idx));
        return idx;
      },
      renderList() {
        const list = [];
        const len = this.totalLen;
        if (len === 0)
          return list;
        if (len === 1) {
          const item = {
            ...this.allList[0]
          };
          item.absIdx = 0;
          item.renderKey = item.id + "_0";
          list.push(item);
          return list;
        }
        if (len === 2) {
          for (let i = 0; i < 2; i++) {
            const item = {
              ...this.allList[i]
            };
            item.absIdx = i;
            item.renderKey = item.id + "_" + i;
            list.push(item);
          }
          return list;
        }
        const center = this.pos;
        for (let offset = -2; offset <= 2; offset++) {
          let realIdx = Math.floor(center) + offset;
          if (realIdx < 0 || realIdx >= len)
            continue;
          const item = {
            ...this.allList[realIdx]
          };
          item.absIdx = realIdx;
          item.renderKey = item.id + "_" + realIdx;
          list.push(item);
        }
        return list;
      }
    },
    watch: {
      focusCardIdx(newVal) {
        this.selectCardIndex = newVal;
      },
      imgList: {
        handler() {
          this.init();
        },
        immediate: true
      }
    },
    mounted() {
      this.init();
    },
    beforeUnmount() {
      this.clearSnapTimer();
      this.clearOpenTimer();
    },
    methods: {
      clearSnapTimer() {
        if (this.snapTimer) {
          clearTimeout(this.snapTimer);
          this.snapTimer = null;
        }
      },
      clearOpenTimer() {
        if (this.openTimer) {
          clearTimeout(this.openTimer);
          this.openTimer = null;
        }
      },
      toggleMiniBar() {
        if (this.opening)
          return;
        this.showMiniBar = !this.showMiniBar;
        if (this.showMiniBar) {
          this.selectCardIndex = this.focusCardIdx;
        }
      },
      selectCardFromList(idx) {
        if (this.opening)
          return;
        this.selectCardIndex = idx;
        this.animateTo(idx);
      },
      animateTo(targetIndex) {
        const target = Math.max(0, Math.min(this.totalLen - 1, targetIndex));
        if (Math.abs(target - this.pos) < 1e-3) {
          this.pos = target;
          return;
        }
        this.clearSnapTimer();
        this.isAnimating = true;
        this.pos = target;
        this.snapTimer = setTimeout(() => {
          this.snapTimer = null;
          if (!this.flyingId)
            this.isAnimating = false;
        }, 320);
      },
      init() {
        this.clearSnapTimer();
        this.clearOpenTimer();
        this.allList = JSON.parse(JSON.stringify(this.imgList || []));
        this.pos = 0;
        this.flyingId = null;
        this.deleteOffset = 0;
        this.scrubbing = false;
        this.isAnimating = false;
        this.showMiniBar = false;
        this.selectCardIndex = 0;
        this.opening = false;
        this.openingCardId = null;
      },
      onCardClick(item) {
        if (item.absIdx !== this.focusCardIdx)
          return;
        if (this.openingCardId === item.id) {
          if (this.opening)
            return;
          this.enterWebHuman();
          return;
        }
        if (this.opening || this.isAnimating || this.flyingId)
          return;
        this.opening = true;
        this.openingCardId = item.id;
        this.clearOpenTimer();
        this.openTimer = setTimeout(() => {
          this.opening = false;
        }, this.openDuration);
      },
      enterWebHuman() {
        if (this.navigating)
          return;
        this.navigating = true;
        uni.navigateTo({
          url: this.jumpUrl,
          success: () => {
            this.openingCardId = null;
            this.opening = false;
          },
          complete: () => {
            setTimeout(() => {
              this.navigating = false;
            }, 400);
          }
        });
      },
      getCardStyle(item) {
        const len = this.totalLen;
        let flyY = 0;
        if (this.flyingId === item.id)
          flyY = this.deleteOffset;
        if (len === 1) {
          return {
            transform: `translate(0rpx, ${flyY}rpx) rotate(0deg) scale(1)`,
            zIndex: 10
          };
        }
        if (len === 2) {
          if (item.absIdx === 0) {
            return {
              transform: `translate(-54rpx, ${flyY}rpx) rotate(0deg) scale(0.95)`,
              zIndex: 2
            };
          } else {
            return {
              transform: `translate(54rpx, ${flyY}rpx) rotate(0deg) scale(0.95)`,
              zIndex: 1
            };
          }
        }
        const r = item.absIdx - this.pos;
        const ar = Math.abs(r);
        const sign = r < 0 ? -1 : 1;
        const x = sign * ((this.baseCardWidth - 20) * Math.min(ar, 1) + 119 * Math.max(ar - 1, 0));
        const offsetY = ar * 22;
        const scale = Math.max(1 - 0.12 * Math.min(ar, 1) - 0.06 * Math.max(ar - 1, 0), 0.65);
        const z = 1e3 - Math.round(ar * 100);
        return {
          transform: `translate(${Math.round(x)}rpx, ${offsetY + flyY}rpx) rotate(0deg) scale(${scale.toFixed(3)})`,
          zIndex: z
        };
      },
      handleTouchStart(e) {
        if (this.isAnimating || this.flyingId || this.opening)
          return;
        const t = e.touches[0];
        if (!t)
          return;
        this.touchStartX = t.pageX;
        this.touchStartY = t.pageY;
        this.touchStartTime = Date.now();
        this.dragStartPos = this.pos;
        this.scrubbing = true;
      },
      handleTouchMove(e) {
        if (this.isAnimating || this.flyingId || this.opening)
          return;
        const t = e.touches[0];
        if (!t)
          return;
        const dx = t.pageX - this.touchStartX;
        if (Math.abs(dx) >= Math.abs(t.pageY - this.touchStartY)) {
          if (this.openingCardId) {
            this.openingCardId = null;
            this.opening = false;
          }
          let p = this.dragStartPos + -dx / this.unitPx;
          p = Math.max(0, Math.min(this.totalLen - 1, p));
          this.pos = p;
        }
      },
      handleTouchEnd(e) {
        if (this.isAnimating || this.flyingId || this.opening)
          return;
        this.scrubbing = false;
        const t = e.changedTouches && e.changedTouches[0] || e.touches[0];
        if (!t) {
          this.animateTo(this.focusCardIdx);
          return;
        }
        const dx = t.pageX - this.touchStartX;
        const dy = t.pageY - this.touchStartY;
        const dt = Math.max(1, Date.now() - this.touchStartTime);
        const speedX = Math.abs(dx) / dt;
        if (Math.abs(dx) >= Math.abs(dy)) {
          let extra = 0;
          if (speedX > this.speedThreshold) {
            extra = dx < 0 ? 1 : -1;
          }
          this.animateTo(this.focusCardIdx + extra);
          return;
        }
        this.animateTo(this.focusCardIdx);
        if (dy > this.downThreshold) {
          this.playFlyAwayAnim();
        }
      },
      playFlyAwayAnim() {
        const focus = this.allList[this.focusCardIdx];
        if (!focus)
          return;
        this.isAnimating = true;
        this.flyingId = focus.id;
        this.$nextTick(() => {
          setTimeout(() => {
            this.deleteOffset = 1100;
          }, 30);
        });
        setTimeout(() => {
          this.flyingId = null;
          this.deleteOffset = 0;
          this.isAnimating = false;
        }, 420);
      }
    }
  };
  function _sfc_render$q(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock(
      "view",
      {
        class: vue.normalizeClass(["card-wrap", { "has-opened": !!$data.openingCardId }])
      },
      [
        vue.createElementVNode(
          "view",
          {
            class: vue.normalizeClass(["card-container", { "is-scrubbing": $data.scrubbing, "is-opening": $data.opening }]),
            onTouchstart: _cache[0] || (_cache[0] = vue.withModifiers((...args) => $options.handleTouchStart && $options.handleTouchStart(...args), ["stop"])),
            onTouchmove: _cache[1] || (_cache[1] = vue.withModifiers((...args) => $options.handleTouchMove && $options.handleTouchMove(...args), ["stop", "prevent"])),
            onTouchend: _cache[2] || (_cache[2] = vue.withModifiers((...args) => $options.handleTouchEnd && $options.handleTouchEnd(...args), ["stop"])),
            onTouchcancel: _cache[3] || (_cache[3] = vue.withModifiers((...args) => $options.handleTouchEnd && $options.handleTouchEnd(...args), ["stop"]))
          },
          [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($options.renderList, (item) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  key: item.renderKey,
                  class: vue.normalizeClass(["card-item", {
                    "is-flying": $data.flyingId === item.id,
                    "is-opening-card": $data.openingCardId === item.id,
                    "is-dim": !!$data.openingCardId && $data.openingCardId !== item.id
                  }]),
                  style: vue.normalizeStyle($options.getCardStyle(item)),
                  onClick: vue.withModifiers(($event) => $options.onCardClick(item), ["stop"])
                }, [
                  vue.createElementVNode(
                    "view",
                    {
                      class: vue.normalizeClass(["card-inner", { "is-open": $data.openingCardId === item.id }])
                    },
                    [
                      vue.createElementVNode("image", {
                        class: "card-base",
                        src: $props.boxImg,
                        mode: "aspectFit"
                      }, null, 8, ["src"]),
                      vue.createElementVNode("image", {
                        class: "card-img",
                        src: item.src,
                        mode: "scaleToFill"
                      }, null, 8, ["src"])
                    ],
                    2
                    /* CLASS */
                  ),
                  vue.createElementVNode("view", { class: "box-shell" }, [
                    vue.createElementVNode(
                      "view",
                      {
                        class: vue.normalizeClass(["lid-shadow", { "is-open": $data.openingCardId === item.id }])
                      },
                      null,
                      2
                      /* CLASS */
                    ),
                    vue.createElementVNode(
                      "view",
                      {
                        class: vue.normalizeClass(["lid", { "is-open": $data.openingCardId === item.id }])
                      },
                      [
                        vue.createElementVNode("view", { class: "glass" }),
                        vue.createElementVNode("image", {
                          class: "lid-frame",
                          src: $props.lidImg,
                          mode: "aspectFit"
                        }, null, 8, ["src"])
                      ],
                      2
                      /* CLASS */
                    )
                  ])
                ], 14, ["onClick"]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ],
          34
          /* CLASS, NEED_HYDRATION */
        ),
        vue.createElementVNode("view", { class: "mini-card-bar-wrap" }, [
          $data.showMiniBar ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 0,
            class: "mini-card-bar"
          }, [
            vue.createElementVNode("view", { class: "fade-mask fade-left" }),
            vue.createElementVNode("view", { class: "fade-mask fade-right" }),
            vue.createElementVNode("scroll-view", {
              class: "mini-scroll",
              "scroll-x": "",
              "show-scrollbar": false
            }, [
              vue.createElementVNode("view", { class: "mini-inner" }, [
                (vue.openBlock(true), vue.createElementBlock(
                  vue.Fragment,
                  null,
                  vue.renderList($props.imgList, (item, idx) => {
                    return vue.openBlock(), vue.createElementBlock("view", {
                      key: "mini_" + item.id,
                      class: vue.normalizeClass(["mini-card", { "is-active": $data.selectCardIndex === idx }]),
                      onClick: ($event) => $options.selectCardFromList(idx)
                    }, [
                      vue.createElementVNode("image", {
                        src: item.src,
                        mode: "aspectFill"
                      }, null, 8, ["src"]),
                      !item.owned ? (vue.openBlock(), vue.createElementBlock("view", {
                        key: 0,
                        class: "mini-card-mask"
                      }, [
                        vue.createElementVNode("text", { class: "mini-lock" }, "🔒")
                      ])) : vue.createCommentVNode("v-if", true)
                    ], 10, ["onClick"]);
                  }),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ])
          ])) : vue.createCommentVNode("v-if", true)
        ]),
        vue.createElementVNode("view", {
          class: "stash-bar",
          onClick: _cache[4] || (_cache[4] = vue.withModifiers((...args) => $options.toggleMiniBar && $options.toggleMiniBar(...args), ["stop"]))
        }, [
          vue.createElementVNode("view", { class: "stash-left" }, [
            vue.createElementVNode("view", { class: "stash-stack" }, [
              (vue.openBlock(true), vue.createElementBlock(
                vue.Fragment,
                null,
                vue.renderList($options.originFirstThree, (item, idx) => {
                  return vue.openBlock(), vue.createElementBlock(
                    "view",
                    {
                      key: "stack_" + item.id,
                      class: "stash-stack-card",
                      style: vue.normalizeStyle({
                        zIndex: $options.originFirstThree.length - idx,
                        transform: `translateX(${idx * 10}rpx)`
                      })
                    },
                    [
                      vue.createElementVNode("image", {
                        src: item.src,
                        mode: "aspectFill"
                      }, null, 8, ["src"]),
                      !item.owned ? (vue.openBlock(), vue.createElementBlock("view", {
                        key: 0,
                        class: "stash-stack-lock"
                      }, "🔒")) : vue.createCommentVNode("v-if", true)
                    ],
                    4
                    /* STYLE */
                  );
                }),
                128
                /* KEYED_FRAGMENT */
              ))
            ]),
            vue.createElementVNode("view", { class: "stash-info" }, [
              vue.createElementVNode("text", { class: "stash-name" }, "卡堆"),
              vue.createElementVNode(
                "text",
                { class: "stash-count" },
                vue.toDisplayString($options.ownedTotalCount) + " 张",
                1
                /* TEXT */
              )
            ])
          ]),
          vue.createElementVNode("view", { class: "stash-arrow" }, [
            vue.createElementVNode(
              "text",
              {
                class: vue.normalizeClass({ "arrow-up": $data.showMiniBar })
              },
              "↑",
              2
              /* CLASS */
            )
          ])
        ]),
        vue.createElementVNode("image", {
          class: "img-preload",
          src: $props.lidImg
        }, null, 8, ["src"]),
        vue.createElementVNode("image", {
          class: "img-preload",
          src: $props.boxImg
        }, null, 8, ["src"])
      ],
      2
      /* CLASS */
    );
  }
  const PagesComponentCardSwiperNew = /* @__PURE__ */ _export_sfc(_sfc_main$r, [["render", _sfc_render$q], ["__scopeId", "data-v-a1ff407c"], ["__file", "D:/jqm-uni-app/jqm_app/pages/component/card-swiper-new.vue"]]);
  var isVue2 = false;
  function set(target, key, val) {
    if (Array.isArray(target)) {
      target.length = Math.max(target.length, key);
      target.splice(key, 1, val);
      return val;
    }
    target[key] = val;
    return val;
  }
  function del(target, key) {
    if (Array.isArray(target)) {
      target.splice(key, 1);
      return;
    }
    delete target[key];
  }
  function getDevtoolsGlobalHook() {
    return getTarget().__VUE_DEVTOOLS_GLOBAL_HOOK__;
  }
  function getTarget() {
    return typeof navigator !== "undefined" && typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {};
  }
  const isProxyAvailable = typeof Proxy === "function";
  const HOOK_SETUP = "devtools-plugin:setup";
  const HOOK_PLUGIN_SETTINGS_SET = "plugin:settings:set";
  let supported;
  let perf;
  function isPerformanceSupported() {
    var _a;
    if (supported !== void 0) {
      return supported;
    }
    if (typeof window !== "undefined" && window.performance) {
      supported = true;
      perf = window.performance;
    } else if (typeof global !== "undefined" && ((_a = global.perf_hooks) === null || _a === void 0 ? void 0 : _a.performance)) {
      supported = true;
      perf = global.perf_hooks.performance;
    } else {
      supported = false;
    }
    return supported;
  }
  function now() {
    return isPerformanceSupported() ? perf.now() : Date.now();
  }
  class ApiProxy {
    constructor(plugin, hook) {
      this.target = null;
      this.targetQueue = [];
      this.onQueue = [];
      this.plugin = plugin;
      this.hook = hook;
      const defaultSettings = {};
      if (plugin.settings) {
        for (const id in plugin.settings) {
          const item = plugin.settings[id];
          defaultSettings[id] = item.defaultValue;
        }
      }
      const localSettingsSaveId = `__vue-devtools-plugin-settings__${plugin.id}`;
      let currentSettings = Object.assign({}, defaultSettings);
      try {
        const raw = localStorage.getItem(localSettingsSaveId);
        const data = JSON.parse(raw);
        Object.assign(currentSettings, data);
      } catch (e) {
      }
      this.fallbacks = {
        getSettings() {
          return currentSettings;
        },
        setSettings(value) {
          try {
            localStorage.setItem(localSettingsSaveId, JSON.stringify(value));
          } catch (e) {
          }
          currentSettings = value;
        },
        now() {
          return now();
        }
      };
      if (hook) {
        hook.on(HOOK_PLUGIN_SETTINGS_SET, (pluginId, value) => {
          if (pluginId === this.plugin.id) {
            this.fallbacks.setSettings(value);
          }
        });
      }
      this.proxiedOn = new Proxy({}, {
        get: (_target, prop) => {
          if (this.target) {
            return this.target.on[prop];
          } else {
            return (...args) => {
              this.onQueue.push({
                method: prop,
                args
              });
            };
          }
        }
      });
      this.proxiedTarget = new Proxy({}, {
        get: (_target, prop) => {
          if (this.target) {
            return this.target[prop];
          } else if (prop === "on") {
            return this.proxiedOn;
          } else if (Object.keys(this.fallbacks).includes(prop)) {
            return (...args) => {
              this.targetQueue.push({
                method: prop,
                args,
                resolve: () => {
                }
              });
              return this.fallbacks[prop](...args);
            };
          } else {
            return (...args) => {
              return new Promise((resolve) => {
                this.targetQueue.push({
                  method: prop,
                  args,
                  resolve
                });
              });
            };
          }
        }
      });
    }
    async setRealTarget(target) {
      this.target = target;
      for (const item of this.onQueue) {
        this.target.on[item.method](...item.args);
      }
      for (const item of this.targetQueue) {
        item.resolve(await this.target[item.method](...item.args));
      }
    }
  }
  function setupDevtoolsPlugin(pluginDescriptor, setupFn) {
    const descriptor = pluginDescriptor;
    const target = getTarget();
    const hook = getDevtoolsGlobalHook();
    const enableProxy = isProxyAvailable && descriptor.enableEarlyProxy;
    if (hook && (target.__VUE_DEVTOOLS_PLUGIN_API_AVAILABLE__ || !enableProxy)) {
      hook.emit(HOOK_SETUP, pluginDescriptor, setupFn);
    } else {
      const proxy = enableProxy ? new ApiProxy(descriptor, hook) : null;
      const list = target.__VUE_DEVTOOLS_PLUGINS__ = target.__VUE_DEVTOOLS_PLUGINS__ || [];
      list.push({
        pluginDescriptor: descriptor,
        setupFn,
        proxy
      });
      if (proxy)
        setupFn(proxy.proxiedTarget);
    }
  }
  /*!
   * pinia v2.1.7
   * (c) 2023 Eduardo San Martin Morote
   * @license MIT
   */
  let activePinia;
  const setActivePinia = (pinia) => activePinia = pinia;
  const getActivePinia = () => vue.hasInjectionContext() && vue.inject(piniaSymbol) || activePinia;
  const piniaSymbol = Symbol("pinia");
  function isPlainObject(o) {
    return o && typeof o === "object" && Object.prototype.toString.call(o) === "[object Object]" && typeof o.toJSON !== "function";
  }
  var MutationType;
  (function(MutationType2) {
    MutationType2["direct"] = "direct";
    MutationType2["patchObject"] = "patch object";
    MutationType2["patchFunction"] = "patch function";
  })(MutationType || (MutationType = {}));
  const IS_CLIENT = typeof window !== "undefined";
  const USE_DEVTOOLS = IS_CLIENT;
  const _global = /* @__PURE__ */ (() => typeof window === "object" && window.window === window ? window : typeof self === "object" && self.self === self ? self : typeof global === "object" && global.global === global ? global : typeof globalThis === "object" ? globalThis : { HTMLElement: null })();
  function bom(blob, { autoBom = false } = {}) {
    if (autoBom && /^\s*(?:text\/\S*|application\/xml|\S*\/\S*\+xml)\s*;.*charset\s*=\s*utf-8/i.test(blob.type)) {
      return new Blob([String.fromCharCode(65279), blob], { type: blob.type });
    }
    return blob;
  }
  function download(url, name2, opts) {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", url);
    xhr.responseType = "blob";
    xhr.onload = function() {
      saveAs(xhr.response, name2, opts);
    };
    xhr.onerror = function() {
      console.error("could not download file");
    };
    xhr.send();
  }
  function corsEnabled(url) {
    const xhr = new XMLHttpRequest();
    xhr.open("HEAD", url, false);
    try {
      xhr.send();
    } catch (e) {
    }
    return xhr.status >= 200 && xhr.status <= 299;
  }
  function click(node) {
    try {
      node.dispatchEvent(new MouseEvent("click"));
    } catch (e) {
      const evt = document.createEvent("MouseEvents");
      evt.initMouseEvent("click", true, true, window, 0, 0, 0, 80, 20, false, false, false, false, 0, null);
      node.dispatchEvent(evt);
    }
  }
  const _navigator = typeof navigator === "object" ? navigator : { userAgent: "" };
  const isMacOSWebView = /* @__PURE__ */ (() => /Macintosh/.test(_navigator.userAgent) && /AppleWebKit/.test(_navigator.userAgent) && !/Safari/.test(_navigator.userAgent))();
  const saveAs = !IS_CLIENT ? () => {
  } : (
    // Use download attribute first if possible (#193 Lumia mobile) unless this is a macOS WebView or mini program
    typeof HTMLAnchorElement !== "undefined" && "download" in HTMLAnchorElement.prototype && !isMacOSWebView ? downloadSaveAs : (
      // Use msSaveOrOpenBlob as a second approach
      "msSaveOrOpenBlob" in _navigator ? msSaveAs : (
        // Fallback to using FileReader and a popup
        fileSaverSaveAs
      )
    )
  );
  function downloadSaveAs(blob, name2 = "download", opts) {
    const a = document.createElement("a");
    a.download = name2;
    a.rel = "noopener";
    if (typeof blob === "string") {
      a.href = blob;
      if (a.origin !== location.origin) {
        if (corsEnabled(a.href)) {
          download(blob, name2, opts);
        } else {
          a.target = "_blank";
          click(a);
        }
      } else {
        click(a);
      }
    } else {
      a.href = URL.createObjectURL(blob);
      setTimeout(function() {
        URL.revokeObjectURL(a.href);
      }, 4e4);
      setTimeout(function() {
        click(a);
      }, 0);
    }
  }
  function msSaveAs(blob, name2 = "download", opts) {
    if (typeof blob === "string") {
      if (corsEnabled(blob)) {
        download(blob, name2, opts);
      } else {
        const a = document.createElement("a");
        a.href = blob;
        a.target = "_blank";
        setTimeout(function() {
          click(a);
        });
      }
    } else {
      navigator.msSaveOrOpenBlob(bom(blob, opts), name2);
    }
  }
  function fileSaverSaveAs(blob, name2, opts, popup) {
    popup = popup || open("", "_blank");
    if (popup) {
      popup.document.title = popup.document.body.innerText = "downloading...";
    }
    if (typeof blob === "string")
      return download(blob, name2, opts);
    const force = blob.type === "application/octet-stream";
    const isSafari = /constructor/i.test(String(_global.HTMLElement)) || "safari" in _global;
    const isChromeIOS = /CriOS\/[\d]+/.test(navigator.userAgent);
    if ((isChromeIOS || force && isSafari || isMacOSWebView) && typeof FileReader !== "undefined") {
      const reader = new FileReader();
      reader.onloadend = function() {
        let url = reader.result;
        if (typeof url !== "string") {
          popup = null;
          throw new Error("Wrong reader.result type");
        }
        url = isChromeIOS ? url : url.replace(/^data:[^;]*;/, "data:attachment/file;");
        if (popup) {
          popup.location.href = url;
        } else {
          location.assign(url);
        }
        popup = null;
      };
      reader.readAsDataURL(blob);
    } else {
      const url = URL.createObjectURL(blob);
      if (popup)
        popup.location.assign(url);
      else
        location.href = url;
      popup = null;
      setTimeout(function() {
        URL.revokeObjectURL(url);
      }, 4e4);
    }
  }
  function toastMessage(message, type) {
    const piniaMessage = "🍍 " + message;
    if (typeof __VUE_DEVTOOLS_TOAST__ === "function") {
      __VUE_DEVTOOLS_TOAST__(piniaMessage, type);
    } else if (type === "error") {
      console.error(piniaMessage);
    } else if (type === "warn") {
      console.warn(piniaMessage);
    } else {
      console.log(piniaMessage);
    }
  }
  function isPinia(o) {
    return "_a" in o && "install" in o;
  }
  function checkClipboardAccess() {
    if (!("clipboard" in navigator)) {
      toastMessage(`Your browser doesn't support the Clipboard API`, "error");
      return true;
    }
  }
  function checkNotFocusedError(error) {
    if (error instanceof Error && error.message.toLowerCase().includes("document is not focused")) {
      toastMessage('You need to activate the "Emulate a focused page" setting in the "Rendering" panel of devtools.', "warn");
      return true;
    }
    return false;
  }
  async function actionGlobalCopyState(pinia) {
    if (checkClipboardAccess())
      return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(pinia.state.value));
      toastMessage("Global state copied to clipboard.");
    } catch (error) {
      if (checkNotFocusedError(error))
        return;
      toastMessage(`Failed to serialize the state. Check the console for more details.`, "error");
      console.error(error);
    }
  }
  async function actionGlobalPasteState(pinia) {
    if (checkClipboardAccess())
      return;
    try {
      loadStoresState(pinia, JSON.parse(await navigator.clipboard.readText()));
      toastMessage("Global state pasted from clipboard.");
    } catch (error) {
      if (checkNotFocusedError(error))
        return;
      toastMessage(`Failed to deserialize the state from clipboard. Check the console for more details.`, "error");
      console.error(error);
    }
  }
  async function actionGlobalSaveState(pinia) {
    try {
      saveAs(new Blob([JSON.stringify(pinia.state.value)], {
        type: "text/plain;charset=utf-8"
      }), "pinia-state.json");
    } catch (error) {
      toastMessage(`Failed to export the state as JSON. Check the console for more details.`, "error");
      console.error(error);
    }
  }
  let fileInput;
  function getFileOpener() {
    if (!fileInput) {
      fileInput = document.createElement("input");
      fileInput.type = "file";
      fileInput.accept = ".json";
    }
    function openFile() {
      return new Promise((resolve, reject) => {
        fileInput.onchange = async () => {
          const files = fileInput.files;
          if (!files)
            return resolve(null);
          const file = files.item(0);
          if (!file)
            return resolve(null);
          return resolve({ text: await file.text(), file });
        };
        fileInput.oncancel = () => resolve(null);
        fileInput.onerror = reject;
        fileInput.click();
      });
    }
    return openFile;
  }
  async function actionGlobalOpenStateFile(pinia) {
    try {
      const open2 = getFileOpener();
      const result = await open2();
      if (!result)
        return;
      const { text, file } = result;
      loadStoresState(pinia, JSON.parse(text));
      toastMessage(`Global state imported from "${file.name}".`);
    } catch (error) {
      toastMessage(`Failed to import the state from JSON. Check the console for more details.`, "error");
      console.error(error);
    }
  }
  function loadStoresState(pinia, state) {
    for (const key in state) {
      const storeState = pinia.state.value[key];
      if (storeState) {
        Object.assign(storeState, state[key]);
      } else {
        pinia.state.value[key] = state[key];
      }
    }
  }
  function formatDisplay(display) {
    return {
      _custom: {
        display
      }
    };
  }
  const PINIA_ROOT_LABEL = "🍍 Pinia (root)";
  const PINIA_ROOT_ID = "_root";
  function formatStoreForInspectorTree(store) {
    return isPinia(store) ? {
      id: PINIA_ROOT_ID,
      label: PINIA_ROOT_LABEL
    } : {
      id: store.$id,
      label: store.$id
    };
  }
  function formatStoreForInspectorState(store) {
    if (isPinia(store)) {
      const storeNames = Array.from(store._s.keys());
      const storeMap = store._s;
      const state2 = {
        state: storeNames.map((storeId) => ({
          editable: true,
          key: storeId,
          value: store.state.value[storeId]
        })),
        getters: storeNames.filter((id) => storeMap.get(id)._getters).map((id) => {
          const store2 = storeMap.get(id);
          return {
            editable: false,
            key: id,
            value: store2._getters.reduce((getters, key) => {
              getters[key] = store2[key];
              return getters;
            }, {})
          };
        })
      };
      return state2;
    }
    const state = {
      state: Object.keys(store.$state).map((key) => ({
        editable: true,
        key,
        value: store.$state[key]
      }))
    };
    if (store._getters && store._getters.length) {
      state.getters = store._getters.map((getterName) => ({
        editable: false,
        key: getterName,
        value: store[getterName]
      }));
    }
    if (store._customProperties.size) {
      state.customProperties = Array.from(store._customProperties).map((key) => ({
        editable: true,
        key,
        value: store[key]
      }));
    }
    return state;
  }
  function formatEventData(events) {
    if (!events)
      return {};
    if (Array.isArray(events)) {
      return events.reduce((data, event) => {
        data.keys.push(event.key);
        data.operations.push(event.type);
        data.oldValue[event.key] = event.oldValue;
        data.newValue[event.key] = event.newValue;
        return data;
      }, {
        oldValue: {},
        keys: [],
        operations: [],
        newValue: {}
      });
    } else {
      return {
        operation: formatDisplay(events.type),
        key: formatDisplay(events.key),
        oldValue: events.oldValue,
        newValue: events.newValue
      };
    }
  }
  function formatMutationType(type) {
    switch (type) {
      case MutationType.direct:
        return "mutation";
      case MutationType.patchFunction:
        return "$patch";
      case MutationType.patchObject:
        return "$patch";
      default:
        return "unknown";
    }
  }
  let isTimelineActive = true;
  const componentStateTypes = [];
  const MUTATIONS_LAYER_ID = "pinia:mutations";
  const INSPECTOR_ID = "pinia";
  const { assign: assign$1 } = Object;
  const getStoreType = (id) => "🍍 " + id;
  function registerPiniaDevtools(app, pinia) {
    setupDevtoolsPlugin({
      id: "dev.esm.pinia",
      label: "Pinia 🍍",
      logo: "https://pinia.vuejs.org/logo.svg",
      packageName: "pinia",
      homepage: "https://pinia.vuejs.org",
      componentStateTypes,
      app
    }, (api2) => {
      if (typeof api2.now !== "function") {
        toastMessage("You seem to be using an outdated version of Vue Devtools. Are you still using the Beta release instead of the stable one? You can find the links at https://devtools.vuejs.org/guide/installation.html.");
      }
      api2.addTimelineLayer({
        id: MUTATIONS_LAYER_ID,
        label: `Pinia 🍍`,
        color: 15064968
      });
      api2.addInspector({
        id: INSPECTOR_ID,
        label: "Pinia 🍍",
        icon: "storage",
        treeFilterPlaceholder: "Search stores",
        actions: [
          {
            icon: "content_copy",
            action: () => {
              actionGlobalCopyState(pinia);
            },
            tooltip: "Serialize and copy the state"
          },
          {
            icon: "content_paste",
            action: async () => {
              await actionGlobalPasteState(pinia);
              api2.sendInspectorTree(INSPECTOR_ID);
              api2.sendInspectorState(INSPECTOR_ID);
            },
            tooltip: "Replace the state with the content of your clipboard"
          },
          {
            icon: "save",
            action: () => {
              actionGlobalSaveState(pinia);
            },
            tooltip: "Save the state as a JSON file"
          },
          {
            icon: "folder_open",
            action: async () => {
              await actionGlobalOpenStateFile(pinia);
              api2.sendInspectorTree(INSPECTOR_ID);
              api2.sendInspectorState(INSPECTOR_ID);
            },
            tooltip: "Import the state from a JSON file"
          }
        ],
        nodeActions: [
          {
            icon: "restore",
            tooltip: 'Reset the state (with "$reset")',
            action: (nodeId) => {
              const store = pinia._s.get(nodeId);
              if (!store) {
                toastMessage(`Cannot reset "${nodeId}" store because it wasn't found.`, "warn");
              } else if (typeof store.$reset !== "function") {
                toastMessage(`Cannot reset "${nodeId}" store because it doesn't have a "$reset" method implemented.`, "warn");
              } else {
                store.$reset();
                toastMessage(`Store "${nodeId}" reset.`);
              }
            }
          }
        ]
      });
      api2.on.inspectComponent((payload, ctx) => {
        const proxy = payload.componentInstance && payload.componentInstance.proxy;
        if (proxy && proxy._pStores) {
          const piniaStores = payload.componentInstance.proxy._pStores;
          Object.values(piniaStores).forEach((store) => {
            payload.instanceData.state.push({
              type: getStoreType(store.$id),
              key: "state",
              editable: true,
              value: store._isOptionsAPI ? {
                _custom: {
                  value: vue.toRaw(store.$state),
                  actions: [
                    {
                      icon: "restore",
                      tooltip: "Reset the state of this store",
                      action: () => store.$reset()
                    }
                  ]
                }
              } : (
                // NOTE: workaround to unwrap transferred refs
                Object.keys(store.$state).reduce((state, key) => {
                  state[key] = store.$state[key];
                  return state;
                }, {})
              )
            });
            if (store._getters && store._getters.length) {
              payload.instanceData.state.push({
                type: getStoreType(store.$id),
                key: "getters",
                editable: false,
                value: store._getters.reduce((getters, key) => {
                  try {
                    getters[key] = store[key];
                  } catch (error) {
                    getters[key] = error;
                  }
                  return getters;
                }, {})
              });
            }
          });
        }
      });
      api2.on.getInspectorTree((payload) => {
        if (payload.app === app && payload.inspectorId === INSPECTOR_ID) {
          let stores = [pinia];
          stores = stores.concat(Array.from(pinia._s.values()));
          payload.rootNodes = (payload.filter ? stores.filter((store) => "$id" in store ? store.$id.toLowerCase().includes(payload.filter.toLowerCase()) : PINIA_ROOT_LABEL.toLowerCase().includes(payload.filter.toLowerCase())) : stores).map(formatStoreForInspectorTree);
        }
      });
      api2.on.getInspectorState((payload) => {
        if (payload.app === app && payload.inspectorId === INSPECTOR_ID) {
          const inspectedStore = payload.nodeId === PINIA_ROOT_ID ? pinia : pinia._s.get(payload.nodeId);
          if (!inspectedStore) {
            return;
          }
          if (inspectedStore) {
            payload.state = formatStoreForInspectorState(inspectedStore);
          }
        }
      });
      api2.on.editInspectorState((payload, ctx) => {
        if (payload.app === app && payload.inspectorId === INSPECTOR_ID) {
          const inspectedStore = payload.nodeId === PINIA_ROOT_ID ? pinia : pinia._s.get(payload.nodeId);
          if (!inspectedStore) {
            return toastMessage(`store "${payload.nodeId}" not found`, "error");
          }
          const { path } = payload;
          if (!isPinia(inspectedStore)) {
            if (path.length !== 1 || !inspectedStore._customProperties.has(path[0]) || path[0] in inspectedStore.$state) {
              path.unshift("$state");
            }
          } else {
            path.unshift("state");
          }
          isTimelineActive = false;
          payload.set(inspectedStore, path, payload.state.value);
          isTimelineActive = true;
        }
      });
      api2.on.editComponentState((payload) => {
        if (payload.type.startsWith("🍍")) {
          const storeId = payload.type.replace(/^🍍\s*/, "");
          const store = pinia._s.get(storeId);
          if (!store) {
            return toastMessage(`store "${storeId}" not found`, "error");
          }
          const { path } = payload;
          if (path[0] !== "state") {
            return toastMessage(`Invalid path for store "${storeId}":
${path}
Only state can be modified.`);
          }
          path[0] = "$state";
          isTimelineActive = false;
          payload.set(store, path, payload.state.value);
          isTimelineActive = true;
        }
      });
    });
  }
  function addStoreToDevtools(app, store) {
    if (!componentStateTypes.includes(getStoreType(store.$id))) {
      componentStateTypes.push(getStoreType(store.$id));
    }
    setupDevtoolsPlugin({
      id: "dev.esm.pinia",
      label: "Pinia 🍍",
      logo: "https://pinia.vuejs.org/logo.svg",
      packageName: "pinia",
      homepage: "https://pinia.vuejs.org",
      componentStateTypes,
      app,
      settings: {
        logStoreChanges: {
          label: "Notify about new/deleted stores",
          type: "boolean",
          defaultValue: true
        }
        // useEmojis: {
        //   label: 'Use emojis in messages ⚡️',
        //   type: 'boolean',
        //   defaultValue: true,
        // },
      }
    }, (api2) => {
      const now2 = typeof api2.now === "function" ? api2.now.bind(api2) : Date.now;
      store.$onAction(({ after, onError, name: name2, args }) => {
        const groupId = runningActionId++;
        api2.addTimelineEvent({
          layerId: MUTATIONS_LAYER_ID,
          event: {
            time: now2(),
            title: "🛫 " + name2,
            subtitle: "start",
            data: {
              store: formatDisplay(store.$id),
              action: formatDisplay(name2),
              args
            },
            groupId
          }
        });
        after((result) => {
          activeAction = void 0;
          api2.addTimelineEvent({
            layerId: MUTATIONS_LAYER_ID,
            event: {
              time: now2(),
              title: "🛬 " + name2,
              subtitle: "end",
              data: {
                store: formatDisplay(store.$id),
                action: formatDisplay(name2),
                args,
                result
              },
              groupId
            }
          });
        });
        onError((error) => {
          activeAction = void 0;
          api2.addTimelineEvent({
            layerId: MUTATIONS_LAYER_ID,
            event: {
              time: now2(),
              logType: "error",
              title: "💥 " + name2,
              subtitle: "end",
              data: {
                store: formatDisplay(store.$id),
                action: formatDisplay(name2),
                args,
                error
              },
              groupId
            }
          });
        });
      }, true);
      store._customProperties.forEach((name2) => {
        vue.watch(() => vue.unref(store[name2]), (newValue, oldValue) => {
          api2.notifyComponentUpdate();
          api2.sendInspectorState(INSPECTOR_ID);
          if (isTimelineActive) {
            api2.addTimelineEvent({
              layerId: MUTATIONS_LAYER_ID,
              event: {
                time: now2(),
                title: "Change",
                subtitle: name2,
                data: {
                  newValue,
                  oldValue
                },
                groupId: activeAction
              }
            });
          }
        }, { deep: true });
      });
      store.$subscribe(({ events, type }, state) => {
        api2.notifyComponentUpdate();
        api2.sendInspectorState(INSPECTOR_ID);
        if (!isTimelineActive)
          return;
        const eventData = {
          time: now2(),
          title: formatMutationType(type),
          data: assign$1({ store: formatDisplay(store.$id) }, formatEventData(events)),
          groupId: activeAction
        };
        if (type === MutationType.patchFunction) {
          eventData.subtitle = "⤵️";
        } else if (type === MutationType.patchObject) {
          eventData.subtitle = "🧩";
        } else if (events && !Array.isArray(events)) {
          eventData.subtitle = events.type;
        }
        if (events) {
          eventData.data["rawEvent(s)"] = {
            _custom: {
              display: "DebuggerEvent",
              type: "object",
              tooltip: "raw DebuggerEvent[]",
              value: events
            }
          };
        }
        api2.addTimelineEvent({
          layerId: MUTATIONS_LAYER_ID,
          event: eventData
        });
      }, { detached: true, flush: "sync" });
      const hotUpdate = store._hotUpdate;
      store._hotUpdate = vue.markRaw((newStore) => {
        hotUpdate(newStore);
        api2.addTimelineEvent({
          layerId: MUTATIONS_LAYER_ID,
          event: {
            time: now2(),
            title: "🔥 " + store.$id,
            subtitle: "HMR update",
            data: {
              store: formatDisplay(store.$id),
              info: formatDisplay(`HMR update`)
            }
          }
        });
        api2.notifyComponentUpdate();
        api2.sendInspectorTree(INSPECTOR_ID);
        api2.sendInspectorState(INSPECTOR_ID);
      });
      const { $dispose } = store;
      store.$dispose = () => {
        $dispose();
        api2.notifyComponentUpdate();
        api2.sendInspectorTree(INSPECTOR_ID);
        api2.sendInspectorState(INSPECTOR_ID);
        api2.getSettings().logStoreChanges && toastMessage(`Disposed "${store.$id}" store 🗑`);
      };
      api2.notifyComponentUpdate();
      api2.sendInspectorTree(INSPECTOR_ID);
      api2.sendInspectorState(INSPECTOR_ID);
      api2.getSettings().logStoreChanges && toastMessage(`"${store.$id}" store installed 🆕`);
    });
  }
  let runningActionId = 0;
  let activeAction;
  function patchActionForGrouping(store, actionNames, wrapWithProxy) {
    const actions = actionNames.reduce((storeActions, actionName) => {
      storeActions[actionName] = vue.toRaw(store)[actionName];
      return storeActions;
    }, {});
    for (const actionName in actions) {
      store[actionName] = function() {
        const _actionId = runningActionId;
        const trackedStore = wrapWithProxy ? new Proxy(store, {
          get(...args) {
            activeAction = _actionId;
            return Reflect.get(...args);
          },
          set(...args) {
            activeAction = _actionId;
            return Reflect.set(...args);
          }
        }) : store;
        activeAction = _actionId;
        const retValue = actions[actionName].apply(trackedStore, arguments);
        activeAction = void 0;
        return retValue;
      };
    }
  }
  function devtoolsPlugin({ app, store, options }) {
    if (store.$id.startsWith("__hot:")) {
      return;
    }
    store._isOptionsAPI = !!options.state;
    patchActionForGrouping(store, Object.keys(options.actions), store._isOptionsAPI);
    const originalHotUpdate = store._hotUpdate;
    vue.toRaw(store)._hotUpdate = function(newStore) {
      originalHotUpdate.apply(this, arguments);
      patchActionForGrouping(store, Object.keys(newStore._hmrPayload.actions), !!store._isOptionsAPI);
    };
    addStoreToDevtools(
      app,
      // FIXME: is there a way to allow the assignment from Store<Id, S, G, A> to StoreGeneric?
      store
    );
  }
  function createPinia() {
    const scope = vue.effectScope(true);
    const state = scope.run(() => vue.ref({}));
    let _p = [];
    let toBeInstalled = [];
    const pinia = vue.markRaw({
      install(app) {
        setActivePinia(pinia);
        {
          pinia._a = app;
          app.provide(piniaSymbol, pinia);
          app.config.globalProperties.$pinia = pinia;
          if (USE_DEVTOOLS) {
            registerPiniaDevtools(app, pinia);
          }
          toBeInstalled.forEach((plugin) => _p.push(plugin));
          toBeInstalled = [];
        }
      },
      use(plugin) {
        if (!this._a && !isVue2) {
          toBeInstalled.push(plugin);
        } else {
          _p.push(plugin);
        }
        return this;
      },
      _p,
      // it's actually undefined here
      // @ts-expect-error
      _a: null,
      _e: scope,
      _s: /* @__PURE__ */ new Map(),
      state
    });
    if (USE_DEVTOOLS && typeof Proxy !== "undefined") {
      pinia.use(devtoolsPlugin);
    }
    return pinia;
  }
  const isUseStore = (fn) => {
    return typeof fn === "function" && typeof fn.$id === "string";
  };
  function patchObject(newState, oldState) {
    for (const key in oldState) {
      const subPatch = oldState[key];
      if (!(key in newState)) {
        continue;
      }
      const targetValue = newState[key];
      if (isPlainObject(targetValue) && isPlainObject(subPatch) && !vue.isRef(subPatch) && !vue.isReactive(subPatch)) {
        newState[key] = patchObject(targetValue, subPatch);
      } else {
        {
          newState[key] = subPatch;
        }
      }
    }
    return newState;
  }
  function acceptHMRUpdate(initialUseStore, hot) {
    return (newModule) => {
      const pinia = hot.data.pinia || initialUseStore._pinia;
      if (!pinia) {
        return;
      }
      hot.data.pinia = pinia;
      for (const exportName in newModule) {
        const useStore = newModule[exportName];
        if (isUseStore(useStore) && pinia._s.has(useStore.$id)) {
          const id = useStore.$id;
          if (id !== initialUseStore.$id) {
            console.warn(`The id of the store changed from "${initialUseStore.$id}" to "${id}". Reloading.`);
            return hot.invalidate();
          }
          const existingStore = pinia._s.get(id);
          if (!existingStore) {
            console.log(`[Pinia]: skipping hmr because store doesn't exist yet`);
            return;
          }
          useStore(pinia, existingStore);
        }
      }
    };
  }
  const noop = () => {
  };
  function addSubscription(subscriptions, callback, detached, onCleanup = noop) {
    subscriptions.push(callback);
    const removeSubscription = () => {
      const idx = subscriptions.indexOf(callback);
      if (idx > -1) {
        subscriptions.splice(idx, 1);
        onCleanup();
      }
    };
    if (!detached && vue.getCurrentScope()) {
      vue.onScopeDispose(removeSubscription);
    }
    return removeSubscription;
  }
  function triggerSubscriptions(subscriptions, ...args) {
    subscriptions.slice().forEach((callback) => {
      callback(...args);
    });
  }
  const fallbackRunWithContext = (fn) => fn();
  function mergeReactiveObjects(target, patchToApply) {
    if (target instanceof Map && patchToApply instanceof Map) {
      patchToApply.forEach((value, key) => target.set(key, value));
    }
    if (target instanceof Set && patchToApply instanceof Set) {
      patchToApply.forEach(target.add, target);
    }
    for (const key in patchToApply) {
      if (!patchToApply.hasOwnProperty(key))
        continue;
      const subPatch = patchToApply[key];
      const targetValue = target[key];
      if (isPlainObject(targetValue) && isPlainObject(subPatch) && target.hasOwnProperty(key) && !vue.isRef(subPatch) && !vue.isReactive(subPatch)) {
        target[key] = mergeReactiveObjects(targetValue, subPatch);
      } else {
        target[key] = subPatch;
      }
    }
    return target;
  }
  const skipHydrateSymbol = Symbol("pinia:skipHydration");
  function skipHydrate(obj) {
    return Object.defineProperty(obj, skipHydrateSymbol, {});
  }
  function shouldHydrate(obj) {
    return !isPlainObject(obj) || !obj.hasOwnProperty(skipHydrateSymbol);
  }
  const { assign } = Object;
  function isComputed(o) {
    return !!(vue.isRef(o) && o.effect);
  }
  function createOptionsStore(id, options, pinia, hot) {
    const { state, actions, getters } = options;
    const initialState = pinia.state.value[id];
    let store;
    function setup() {
      if (!initialState && !hot) {
        {
          pinia.state.value[id] = state ? state() : {};
        }
      }
      const localState = hot ? (
        // use ref() to unwrap refs inside state TODO: check if this is still necessary
        vue.toRefs(vue.ref(state ? state() : {}).value)
      ) : vue.toRefs(pinia.state.value[id]);
      return assign(localState, actions, Object.keys(getters || {}).reduce((computedGetters, name2) => {
        if (name2 in localState) {
          console.warn(`[🍍]: A getter cannot have the same name as another state property. Rename one of them. Found with "${name2}" in store "${id}".`);
        }
        computedGetters[name2] = vue.markRaw(vue.computed(() => {
          setActivePinia(pinia);
          const store2 = pinia._s.get(id);
          return getters[name2].call(store2, store2);
        }));
        return computedGetters;
      }, {}));
    }
    store = createSetupStore(id, setup, options, pinia, hot, true);
    return store;
  }
  function createSetupStore($id, setup, options = {}, pinia, hot, isOptionsStore) {
    let scope;
    const optionsForPlugin = assign({ actions: {} }, options);
    if (!pinia._e.active) {
      throw new Error("Pinia destroyed");
    }
    const $subscribeOptions = {
      deep: true
      // flush: 'post',
    };
    {
      $subscribeOptions.onTrigger = (event) => {
        if (isListening) {
          debuggerEvents = event;
        } else if (isListening == false && !store._hotUpdating) {
          if (Array.isArray(debuggerEvents)) {
            debuggerEvents.push(event);
          } else {
            console.error("🍍 debuggerEvents should be an array. This is most likely an internal Pinia bug.");
          }
        }
      };
    }
    let isListening;
    let isSyncListening;
    let subscriptions = [];
    let actionSubscriptions = [];
    let debuggerEvents;
    const initialState = pinia.state.value[$id];
    if (!isOptionsStore && !initialState && !hot) {
      {
        pinia.state.value[$id] = {};
      }
    }
    const hotState = vue.ref({});
    let activeListener;
    function $patch(partialStateOrMutator) {
      let subscriptionMutation;
      isListening = isSyncListening = false;
      {
        debuggerEvents = [];
      }
      if (typeof partialStateOrMutator === "function") {
        partialStateOrMutator(pinia.state.value[$id]);
        subscriptionMutation = {
          type: MutationType.patchFunction,
          storeId: $id,
          events: debuggerEvents
        };
      } else {
        mergeReactiveObjects(pinia.state.value[$id], partialStateOrMutator);
        subscriptionMutation = {
          type: MutationType.patchObject,
          payload: partialStateOrMutator,
          storeId: $id,
          events: debuggerEvents
        };
      }
      const myListenerId = activeListener = Symbol();
      vue.nextTick().then(() => {
        if (activeListener === myListenerId) {
          isListening = true;
        }
      });
      isSyncListening = true;
      triggerSubscriptions(subscriptions, subscriptionMutation, pinia.state.value[$id]);
    }
    const $reset = isOptionsStore ? function $reset2() {
      const { state } = options;
      const newState = state ? state() : {};
      this.$patch(($state) => {
        assign($state, newState);
      });
    } : (
      /* istanbul ignore next */
      () => {
        throw new Error(`🍍: Store "${$id}" is built using the setup syntax and does not implement $reset().`);
      }
    );
    function $dispose() {
      scope.stop();
      subscriptions = [];
      actionSubscriptions = [];
      pinia._s.delete($id);
    }
    function wrapAction(name2, action) {
      return function() {
        setActivePinia(pinia);
        const args = Array.from(arguments);
        const afterCallbackList = [];
        const onErrorCallbackList = [];
        function after(callback) {
          afterCallbackList.push(callback);
        }
        function onError(callback) {
          onErrorCallbackList.push(callback);
        }
        triggerSubscriptions(actionSubscriptions, {
          args,
          name: name2,
          store,
          after,
          onError
        });
        let ret;
        try {
          ret = action.apply(this && this.$id === $id ? this : store, args);
        } catch (error) {
          triggerSubscriptions(onErrorCallbackList, error);
          throw error;
        }
        if (ret instanceof Promise) {
          return ret.then((value) => {
            triggerSubscriptions(afterCallbackList, value);
            return value;
          }).catch((error) => {
            triggerSubscriptions(onErrorCallbackList, error);
            return Promise.reject(error);
          });
        }
        triggerSubscriptions(afterCallbackList, ret);
        return ret;
      };
    }
    const _hmrPayload = /* @__PURE__ */ vue.markRaw({
      actions: {},
      getters: {},
      state: [],
      hotState
    });
    const partialStore = {
      _p: pinia,
      // _s: scope,
      $id,
      $onAction: addSubscription.bind(null, actionSubscriptions),
      $patch,
      $reset,
      $subscribe(callback, options2 = {}) {
        const removeSubscription = addSubscription(subscriptions, callback, options2.detached, () => stopWatcher());
        const stopWatcher = scope.run(() => vue.watch(() => pinia.state.value[$id], (state) => {
          if (options2.flush === "sync" ? isSyncListening : isListening) {
            callback({
              storeId: $id,
              type: MutationType.direct,
              events: debuggerEvents
            }, state);
          }
        }, assign({}, $subscribeOptions, options2)));
        return removeSubscription;
      },
      $dispose
    };
    const store = vue.reactive(assign(
      {
        _hmrPayload,
        _customProperties: vue.markRaw(/* @__PURE__ */ new Set())
        // devtools custom properties
      },
      partialStore
      // must be added later
      // setupStore
    ));
    pinia._s.set($id, store);
    const runWithContext = pinia._a && pinia._a.runWithContext || fallbackRunWithContext;
    const setupStore = runWithContext(() => pinia._e.run(() => (scope = vue.effectScope()).run(setup)));
    for (const key in setupStore) {
      const prop = setupStore[key];
      if (vue.isRef(prop) && !isComputed(prop) || vue.isReactive(prop)) {
        if (hot) {
          set(hotState.value, key, vue.toRef(setupStore, key));
        } else if (!isOptionsStore) {
          if (initialState && shouldHydrate(prop)) {
            if (vue.isRef(prop)) {
              prop.value = initialState[key];
            } else {
              mergeReactiveObjects(prop, initialState[key]);
            }
          }
          {
            pinia.state.value[$id][key] = prop;
          }
        }
        {
          _hmrPayload.state.push(key);
        }
      } else if (typeof prop === "function") {
        const actionValue = hot ? prop : wrapAction(key, prop);
        {
          setupStore[key] = actionValue;
        }
        {
          _hmrPayload.actions[key] = prop;
        }
        optionsForPlugin.actions[key] = prop;
      } else {
        if (isComputed(prop)) {
          _hmrPayload.getters[key] = isOptionsStore ? (
            // @ts-expect-error
            options.getters[key]
          ) : prop;
          if (IS_CLIENT) {
            const getters = setupStore._getters || // @ts-expect-error: same
            (setupStore._getters = vue.markRaw([]));
            getters.push(key);
          }
        }
      }
    }
    {
      assign(store, setupStore);
      assign(vue.toRaw(store), setupStore);
    }
    Object.defineProperty(store, "$state", {
      get: () => hot ? hotState.value : pinia.state.value[$id],
      set: (state) => {
        if (hot) {
          throw new Error("cannot set hotState");
        }
        $patch(($state) => {
          assign($state, state);
        });
      }
    });
    {
      store._hotUpdate = vue.markRaw((newStore) => {
        store._hotUpdating = true;
        newStore._hmrPayload.state.forEach((stateKey) => {
          if (stateKey in store.$state) {
            const newStateTarget = newStore.$state[stateKey];
            const oldStateSource = store.$state[stateKey];
            if (typeof newStateTarget === "object" && isPlainObject(newStateTarget) && isPlainObject(oldStateSource)) {
              patchObject(newStateTarget, oldStateSource);
            } else {
              newStore.$state[stateKey] = oldStateSource;
            }
          }
          set(store, stateKey, vue.toRef(newStore.$state, stateKey));
        });
        Object.keys(store.$state).forEach((stateKey) => {
          if (!(stateKey in newStore.$state)) {
            del(store, stateKey);
          }
        });
        isListening = false;
        isSyncListening = false;
        pinia.state.value[$id] = vue.toRef(newStore._hmrPayload, "hotState");
        isSyncListening = true;
        vue.nextTick().then(() => {
          isListening = true;
        });
        for (const actionName in newStore._hmrPayload.actions) {
          const action = newStore[actionName];
          set(store, actionName, wrapAction(actionName, action));
        }
        for (const getterName in newStore._hmrPayload.getters) {
          const getter = newStore._hmrPayload.getters[getterName];
          const getterValue = isOptionsStore ? (
            // special handling of options api
            vue.computed(() => {
              setActivePinia(pinia);
              return getter.call(store, store);
            })
          ) : getter;
          set(store, getterName, getterValue);
        }
        Object.keys(store._hmrPayload.getters).forEach((key) => {
          if (!(key in newStore._hmrPayload.getters)) {
            del(store, key);
          }
        });
        Object.keys(store._hmrPayload.actions).forEach((key) => {
          if (!(key in newStore._hmrPayload.actions)) {
            del(store, key);
          }
        });
        store._hmrPayload = newStore._hmrPayload;
        store._getters = newStore._getters;
        store._hotUpdating = false;
      });
    }
    if (USE_DEVTOOLS) {
      const nonEnumerable = {
        writable: true,
        configurable: true,
        // avoid warning on devtools trying to display this property
        enumerable: false
      };
      ["_p", "_hmrPayload", "_getters", "_customProperties"].forEach((p) => {
        Object.defineProperty(store, p, assign({ value: store[p] }, nonEnumerable));
      });
    }
    pinia._p.forEach((extender) => {
      if (USE_DEVTOOLS) {
        const extensions = scope.run(() => extender({
          store,
          app: pinia._a,
          pinia,
          options: optionsForPlugin
        }));
        Object.keys(extensions || {}).forEach((key) => store._customProperties.add(key));
        assign(store, extensions);
      } else {
        assign(store, scope.run(() => extender({
          store,
          app: pinia._a,
          pinia,
          options: optionsForPlugin
        })));
      }
    });
    if (store.$state && typeof store.$state === "object" && typeof store.$state.constructor === "function" && !store.$state.constructor.toString().includes("[native code]")) {
      console.warn(`[🍍]: The "state" must be a plain object. It cannot be
	state: () => new MyClass()
Found in store "${store.$id}".`);
    }
    if (initialState && isOptionsStore && options.hydrate) {
      options.hydrate(store.$state, initialState);
    }
    isListening = true;
    isSyncListening = true;
    return store;
  }
  function defineStore(idOrOptions, setup, setupOptions) {
    let id;
    let options;
    const isSetupStore = typeof setup === "function";
    if (typeof idOrOptions === "string") {
      id = idOrOptions;
      options = isSetupStore ? setupOptions : setup;
    } else {
      options = idOrOptions;
      id = idOrOptions.id;
      if (typeof id !== "string") {
        throw new Error(`[🍍]: "defineStore()" must be passed a store id as its first argument.`);
      }
    }
    function useStore(pinia, hot) {
      const hasContext = vue.hasInjectionContext();
      pinia = // in test mode, ignore the argument provided as we can always retrieve a
      // pinia instance with getActivePinia()
      pinia || (hasContext ? vue.inject(piniaSymbol, null) : null);
      if (pinia)
        setActivePinia(pinia);
      if (!activePinia) {
        throw new Error(`[🍍]: "getActivePinia()" was called but there was no active Pinia. Are you trying to use a store before calling "app.use(pinia)"?
See https://pinia.vuejs.org/core-concepts/outside-component-usage.html for help.
This will fail in production.`);
      }
      pinia = activePinia;
      if (!pinia._s.has(id)) {
        if (isSetupStore) {
          createSetupStore(id, setup, options, pinia);
        } else {
          createOptionsStore(id, options, pinia);
        }
        {
          useStore._pinia = pinia;
        }
      }
      const store = pinia._s.get(id);
      if (hot) {
        const hotId = "__hot:" + id;
        const newStore = isSetupStore ? createSetupStore(hotId, setup, options, pinia, true) : createOptionsStore(hotId, assign({}, options), pinia, true);
        hot._hotUpdate(newStore);
        delete pinia.state.value[hotId];
        pinia._s.delete(hotId);
      }
      if (IS_CLIENT) {
        const currentInstance = vue.getCurrentInstance();
        if (currentInstance && currentInstance.proxy && // avoid adding stores that are just built for hot module replacement
        !hot) {
          const vm = currentInstance.proxy;
          const cache = "_pStores" in vm ? vm._pStores : vm._pStores = {};
          cache[id] = store;
        }
      }
      return store;
    }
    useStore.$id = id;
    return useStore;
  }
  let mapStoreSuffix = "Store";
  function setMapStoreSuffix(suffix) {
    mapStoreSuffix = suffix;
  }
  function mapStores(...stores) {
    if (Array.isArray(stores[0])) {
      console.warn(`[🍍]: Directly pass all stores to "mapStores()" without putting them in an array:
Replace
	mapStores([useAuthStore, useCartStore])
with
	mapStores(useAuthStore, useCartStore)
This will fail in production if not fixed.`);
      stores = stores[0];
    }
    return stores.reduce((reduced, useStore) => {
      reduced[useStore.$id + mapStoreSuffix] = function() {
        return useStore(this.$pinia);
      };
      return reduced;
    }, {});
  }
  function mapState(useStore, keysOrMapper) {
    return Array.isArray(keysOrMapper) ? keysOrMapper.reduce((reduced, key) => {
      reduced[key] = function() {
        return useStore(this.$pinia)[key];
      };
      return reduced;
    }, {}) : Object.keys(keysOrMapper).reduce((reduced, key) => {
      reduced[key] = function() {
        const store = useStore(this.$pinia);
        const storeKey = keysOrMapper[key];
        return typeof storeKey === "function" ? storeKey.call(this, store) : store[storeKey];
      };
      return reduced;
    }, {});
  }
  const mapGetters = mapState;
  function mapActions(useStore, keysOrMapper) {
    return Array.isArray(keysOrMapper) ? keysOrMapper.reduce((reduced, key) => {
      reduced[key] = function(...args) {
        return useStore(this.$pinia)[key](...args);
      };
      return reduced;
    }, {}) : Object.keys(keysOrMapper).reduce((reduced, key) => {
      reduced[key] = function(...args) {
        return useStore(this.$pinia)[keysOrMapper[key]](...args);
      };
      return reduced;
    }, {});
  }
  function mapWritableState(useStore, keysOrMapper) {
    return Array.isArray(keysOrMapper) ? keysOrMapper.reduce((reduced, key) => {
      reduced[key] = {
        get() {
          return useStore(this.$pinia)[key];
        },
        set(value) {
          return useStore(this.$pinia)[key] = value;
        }
      };
      return reduced;
    }, {}) : Object.keys(keysOrMapper).reduce((reduced, key) => {
      reduced[key] = {
        get() {
          return useStore(this.$pinia)[keysOrMapper[key]];
        },
        set(value) {
          return useStore(this.$pinia)[keysOrMapper[key]] = value;
        }
      };
      return reduced;
    }, {});
  }
  function storeToRefs(store) {
    {
      store = vue.toRaw(store);
      const refs = {};
      for (const key in store) {
        const value = store[key];
        if (vue.isRef(value) || vue.isReactive(value)) {
          refs[key] = // ---
          vue.toRef(store, key);
        }
      }
      return refs;
    }
  }
  const PiniaVuePlugin = function(_Vue) {
    _Vue.mixin({
      beforeCreate() {
        const options = this.$options;
        if (options.pinia) {
          const pinia = options.pinia;
          if (!this._provided) {
            const provideCache = {};
            Object.defineProperty(this, "_provided", {
              get: () => provideCache,
              set: (v) => Object.assign(provideCache, v)
            });
          }
          this._provided[piniaSymbol] = pinia;
          if (!this.$pinia) {
            this.$pinia = pinia;
          }
          pinia._a = this;
          if (IS_CLIENT) {
            setActivePinia(pinia);
          }
          if (USE_DEVTOOLS) {
            registerPiniaDevtools(pinia._a, pinia);
          }
        } else if (!this.$pinia && options.parent && options.parent.$pinia) {
          this.$pinia = options.parent.$pinia;
        }
      },
      destroyed() {
        delete this._pStores;
      }
    });
  };
  const Pinia = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
    __proto__: null,
    get MutationType() {
      return MutationType;
    },
    PiniaVuePlugin,
    acceptHMRUpdate,
    createPinia,
    defineStore,
    getActivePinia,
    mapActions,
    mapGetters,
    mapState,
    mapStores,
    mapWritableState,
    setActivePinia,
    setMapStoreSuffix,
    skipHydrate,
    storeToRefs
  }, Symbol.toStringTag, { value: "Module" }));
  const TOKEN_KEY = "token";
  const USER_KEY = "userInfo";
  const useUserStore = defineStore("user", {
    state: () => ({
      token: uni.getStorageSync(TOKEN_KEY) || "",
      userInfo: uni.getStorageSync(USER_KEY) || null
    }),
    getters: {
      isLogin: (state) => !!state.token
    },
    actions: {
      /**
       * 保存用户信息（含 token），并同步持久化到本地存储
       */
      setUser(userInfo) {
        if (!userInfo)
          return;
        this.userInfo = userInfo;
        if (userInfo.token)
          this.token = userInfo.token;
        uni.setStorageSync(USER_KEY, userInfo);
        if (this.token)
          uni.setStorageSync(TOKEN_KEY, this.token);
      },
      clearUser() {
        this.token = "";
        this.userInfo = null;
        uni.removeStorageSync(TOKEN_KEY);
        uni.removeStorageSync(USER_KEY);
      }
    }
  });
  const _imports_0$7 = "/static/top-nav-icon/menu.png";
  const _imports_1$5 = "/static/top-nav-icon/rikalm.png";
  const _imports_2$1 = "/static/top-nav-icon/info.png";
  const _imports_3$1 = "/static/top-nav-icon/msg.png";
  const _imports_4$1 = "/static/top-nav-icon/hand.png";
  const _imports_5$1 = "/static/top-nav-icon/watch.png";
  const _imports_6 = "/static/top-nav-icon/dl.png";
  const _sfc_main$q = {
    components: {
      cardSwiper: PagesComponentCardSwiperNew,
      cardSwiperNew: PagesComponentCardSwiper,
      customTabbar: PagesComponentBelowMenu
    },
    data() {
      return {
        tabIndex: 0,
        cardImgArr: [],
        originCardList: []
      };
    },
    computed: {
      hasUnLockCard() {
        return this.cardImgArr.some((item) => item.owned === true);
      }
    },
    onLoad() {
      this.initCards();
    },
    methods: {
      initCards() {
        if (this.originCardList.length === 0) {
          this.cardImgArr = [
            {
              id: 1,
              src: "/static/role/role1.png",
              owned: true,
              starCount: 5
            },
            {
              id: 2,
              src: "/static/role/role2.png",
              owned: false,
              starCount: 0
            },
            {
              id: 3,
              src: "/static/role/role3.png",
              owned: false,
              starCount: 0
            },
            {
              id: 4,
              src: "/static/role/role4.png",
              owned: false,
              starCount: 0
            }
          ];
        } else {
          this.cardImgArr = JSON.parse(JSON.stringify(this.originCardList));
        }
      },
      onTabChange(index) {
        if (index === 1) {
          getApp().globalData.activeTab = 1;
          uni.reLaunch({
            url: "/pages/community/community"
          });
          return;
        }
        if (index === 2) {
          uni.navigateTo({
            url: "/pages/live/live"
          });
          return;
        }
        if (index === 4) {
          const userStore = useUserStore();
          if (userStore.isLogin) {
            getApp().globalData.activeTab = 4;
            uni.reLaunch({
              url: "/pages/my/my"
            });
          } else {
            getApp().globalData.activeTab = 4;
            uni.navigateTo({
              url: "/pages/login/login"
            });
          }
          return;
        }
        this.tabIndex = index;
      },
      onWatchClick() {
      }
    }
  };
  function _sfc_render$p(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_card_swiper = vue.resolveComponent("card-swiper");
    const _component_card_swiper_new = vue.resolveComponent("card-swiper-new");
    const _component_custom_tabbar = vue.resolveComponent("custom-tabbar");
    return vue.openBlock(), vue.createElementBlock("view", { class: "page-wrap" }, [
      vue.createElementVNode("view", { class: "page-header" }, [
        vue.createElementVNode("view", { class: "header-left" }, [
          vue.createElementVNode("image", {
            class: "menu-img",
            src: _imports_0$7,
            mode: "aspectFit"
          }),
          vue.createElementVNode("image", {
            class: "logo-img",
            src: _imports_1$5,
            mode: "aspectFit"
          })
        ]),
        vue.createElementVNode("view", { class: "header-right" }, [
          vue.createElementVNode("view", { class: "bell-wrap" }, [
            vue.createElementVNode("image", {
              class: "bell-img",
              src: _imports_2$1,
              mode: "aspectFit"
            })
          ]),
          vue.createElementVNode("image", {
            class: "mail-img",
            src: _imports_3$1,
            mode: "aspectFit"
          }),
          vue.createElementVNode("image", {
            class: "avatar-img",
            src: _imports_4$1,
            mode: "aspectFill"
          })
        ])
      ]),
      vue.createElementVNode("view", {
        class: "watch-status",
        onClick: _cache[0] || (_cache[0] = (...args) => $options.onWatchClick && $options.onWatchClick(...args))
      }, [
        vue.createElementVNode("image", {
          class: "watch-icon",
          src: _imports_5$1,
          mode: "aspectFit"
        }),
        vue.createElementVNode("text", { class: "watch-text" }, "腕表已连接 | 90%"),
        vue.createElementVNode("image", {
          class: "arrow-right",
          src: _imports_6,
          mode: "aspectFit"
        })
      ]),
      $options.hasUnLockCard ? (vue.openBlock(), vue.createBlock(_component_card_swiper, {
        key: 0,
        imgList: $data.cardImgArr
      }, null, 8, ["imgList"])) : (vue.openBlock(), vue.createBlock(_component_card_swiper_new, {
        key: 1,
        imgList: $data.cardImgArr
      }, null, 8, ["imgList"])),
      vue.createVNode(_component_custom_tabbar, {
        current: $data.tabIndex,
        onChange: $options.onTabChange
      }, null, 8, ["current", "onChange"])
    ]);
  }
  const PagesIndexIndex = /* @__PURE__ */ _export_sfc(_sfc_main$q, [["render", _sfc_render$p], ["__scopeId", "data-v-1cf27b2a"], ["__file", "D:/jqm-uni-app/jqm_app/pages/index/index.vue"]]);
  const _imports_0$6 = "/static/logo.png";
  const _imports_1$4 = "/assets/img.5e05e91b.png";
  function detectSim() {
    return new Promise(async (resolve) => {
      resolve({
        hasSim: false,
        phone: "",
        carrier: ""
      });
    });
  }
  const maskPhone = (p) => String(p).length === 11 ? p.slice(0, 3) + "****" + p.slice(7) : p;
  const isPhone = (v) => /^1[3-9]\d{9}$/.test(String(v || "").trim());
  const isSmsCode = (v) => /^\d{4,6}$/.test(String(v || "").trim());
  const toast = (title) => uni.showToast({
    title,
    icon: "none",
    duration: 1800
  });
  const BASE_URL$2 = "http://192.168.1.222:6600";
  function request$2(options) {
    return new Promise((resolve, reject) => {
      uni.request({
        url: BASE_URL$2 + options.url,
        method: options.method || "POST",
        header: {
          "Content-Type": "application/json"
        },
        data: options.data || {},
        success: (res) => {
          const body = res.data || {};
          if (res.statusCode === 200 && body.success) {
            resolve(body.data);
          } else {
            toast(body.message || "请求失败，请稍后再试");
            reject(body);
          }
        },
        fail: (err) => {
          toast("网络异常，请稍后再试");
          reject(err);
        }
      });
    });
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const api = {
    /** 运营商预取号：返回掩码号 + 临时 token */
    async preFetchNumber() {
      await sleep(700);
      return {
        token: "prefetch_token",
        number: "176****4349",
        carrier: "中国移动"
      };
    },
    /** 一键登录 */
    async loginByOneKey(prefetchToken) {
      await sleep(900);
      return {
        token: "biz_token",
        phone: "17634564349"
      };
    },
    /** 发送短信验证码 */
    async sendSmsCode(phone) {
      return request$2({
        url: "/user/user_account/captcha",
        data: {
          phoneNumber: phone
        }
      });
    },
    /** 验证码登录 */
    async loginBySms(phone, code) {
      const data = await request$2({
        url: "/user/user_account/login",
        data: {
          authorizationMethod: "SMS",
          roleWay: "USER",
          phoneNumber: phone,
          captcha: code
        }
      });
      const currentUser = data && data.currentUser;
      if (!currentUser || !currentUser.token)
        throw new Error("登录失败：未获取到token");
      return currentUser;
    },
    /** 第三方登录 */
    async thirdPartyLogin(platform, code) {
      await sleep(600);
      return {
        needBind: true,
        tempToken: "temp_token_" + platform
      };
    },
    /** 绑定手机号 */
    async bindPhone(payload) {
      await sleep(900);
      return {
        token: "biz_token",
        phone: payload.phone || "17634564349"
      };
    }
  };
  const SVG_BELL$1 = "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><path d='M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6'/><path d='M10.3 19a2 2 0 0 0 3.4 0'/></svg>";
  const SVG_SYNC = "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><path d='M18.5 9.5a6.5 6.5 0 0 0-12.4-1.9'/><path d='M5.5 14.5a6.5 6.5 0 0 0 12.4 1.9'/><path d='M18.6 4.4v3.4h-3.4M5.4 19.6v-3.4h3.4'/></svg>";
  const SVG_APPLE = "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='#ffffff'><path d='M16.3 12.7c0-2.2 1.8-3.3 1.9-3.4-1-1.5-2.6-1.7-3.2-1.7-1.4-.1-2.6.8-3.3.8-.7 0-1.7-.8-2.8-.8-1.4 0-2.8.8-3.5 2.1-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7 1.3 0 1.7.7 2.8.7 1.2 0 1.9-1 2.6-2.1.8-1.2 1.2-2.4 1.2-2.5-.1 0-2.3-.9-2.3-3.1zM14.4 6.3c.6-.7 1-1.7.9-2.7-.9 0-2 .6-2.6 1.3-.6.6-1 1.6-.9 2.6 1 .1 2-.5 2.6-1.2z'/></svg>";
  const toSrc$3 = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  const _sfc_main$p = {
    data() {
      return {
        step: "detect",
        agreed: true,
        maskedPhone: "",
        phoneRaw: "",
        carrier: "",
        prefetchToken: "",
        platform: "",
        tempToken: "",
        loading: false,
        loadingText: "",
        smsLeft: 0,
        bindLeft: 0,
        form: {
          smsPhone: "",
          smsCode: "",
          bindPhone: "",
          bindCode: ""
        },
        socials: [
          {
            key: "weixin",
            src: toSrc$3(SVG_BELL$1)
          },
          {
            key: "qq",
            src: toSrc$3(SVG_SYNC)
          },
          {
            key: "apple",
            src: toSrc$3(SVG_APPLE)
          }
        ]
      };
    },
    onLoad() {
      this.runDetect();
    },
    onUnload() {
      clearInterval(this.t1);
      clearInterval(this.t2);
    },
    methods: {
      async runDetect() {
        this.step = "detect";
        const res = await detectSim();
        this.carrier = res.carrier || "";
        this.phoneRaw = res.phone || "";
        if (!res.hasSim) {
          this.step = "sms";
          return;
        }
        try {
          const pre = await api.preFetchNumber();
          this.prefetchToken = pre.token;
          this.maskedPhone = pre.number || maskPhone(res.phone);
          if (pre.carrier)
            this.carrier = pre.carrier;
        } catch (e) {
          this.maskedPhone = maskPhone(res.phone);
        }
        this.step = "onekey";
      },
      /* ------- 一键登录 ------- */
      async oneKeyLogin() {
        if (!this.checkAgree())
          return;
        if (!this.prefetchToken) {
          toast("本机号码获取失败，请用验证码登录");
          this.step = "sms";
          return;
        }
        this.showLoading("正在获取本机号码…");
        try {
          const res = await api.loginByOneKey(this.prefetchToken);
          this.finish(res);
        } catch (e) {
          this.hideLoading();
          this.step = "sms";
          this.form.smsPhone = this.phoneRaw;
        }
      },
      /* ------- 验证码 ------- */
      goSms() {
        this.step = "sms";
        if (this.phoneRaw)
          this.form.smsPhone = this.phoneRaw;
      },
      async sendSms() {
        if (this.smsLeft > 0)
          return;
        if (!isPhone(this.form.smsPhone))
          return toast("请输入正确的手机号");
        try {
          await api.sendSmsCode(this.form.smsPhone);
          toast("验证码已发送");
          this.startCountdown("sms");
        } catch (e) {
        }
      },
      async smsLogin() {
        if (!this.checkAgree())
          return;
        if (!isPhone(this.form.smsPhone))
          return toast("请输入正确的手机号");
        if (!isSmsCode(this.form.smsCode))
          return toast("请输入验证码");
        this.showLoading("正在登录…");
        try {
          const res = await api.loginBySms(this.form.smsPhone, this.form.smsCode);
          this.finish(res);
        } catch (e) {
          this.hideLoading();
        }
      },
      /* ------- 第三方登录 ------- */
      async thirdLogin(platform) {
        if (!this.checkAgree())
          return;
        const name2 = {
          weixin: "微信",
          qq: "QQ",
          apple: "Apple"
        }[platform] || "第三方";
        this.showLoading("正在跳转" + name2 + "授权…");
        try {
          const code = await this.getAuthCode(platform);
          const res = await api.thirdPartyLogin(platform, code);
          this.platform = platform;
          this.tempToken = res.tempToken || "";
          if (!res.needBind) {
            this.finish(res);
            return;
          }
          this.hideLoading();
          if (!this.maskedPhone && this.phoneRaw)
            this.maskedPhone = maskPhone(this.phoneRaw);
          this.step = "bindOne";
        } catch (e) {
          this.hideLoading();
        }
      },
      getAuthCode(platform) {
        return new Promise((resolve) => {
          if (platform === "weixin" || platform === "qq" || platform === "apple") {
            uni.login({
              provider: platform,
              success: (r) => {
                const ar = r.authResult || {};
                resolve(ar.access_token || ar.openid || r.code || "");
              },
              fail: () => resolve("")
            });
            return;
          }
          resolve("mock_code_" + platform);
        });
      },
      /* ------- 绑定手机号 ------- */
      async bindByOneKey() {
        if (!this.checkAgree())
          return;
        this.showLoading("正在验证本机号码…");
        try {
          const res = await api.bindPhone({
            platform: this.platform,
            tempToken: this.tempToken,
            prefetchToken: this.prefetchToken,
            phone: this.phoneRaw
          });
          this.finish(res);
        } catch (e) {
          this.hideLoading();
        }
      },
      async sendBindSms() {
        if (this.bindLeft > 0)
          return;
        if (!isPhone(this.form.bindPhone))
          return toast("请输入正确的手机号");
        try {
          await api.sendSmsCode(this.form.bindPhone);
          toast("验证码已发送");
          this.startCountdown("bind");
        } catch (e) {
        }
      },
      async bindBySms() {
        if (!this.checkAgree())
          return;
        if (!isPhone(this.form.bindPhone))
          return toast("请输入正确的手机号");
        if (!isSmsCode(this.form.bindCode))
          return toast("请输入验证码");
        this.showLoading("正在绑定…");
        try {
          const res = await api.bindPhone({
            platform: this.platform,
            tempToken: this.tempToken,
            phone: this.form.bindPhone,
            code: this.form.bindCode
          });
          this.finish(res);
        } catch (e) {
          this.hideLoading();
        }
      },
      /* ------- 公共 ------- */
      checkAgree() {
        if (!this.agreed) {
          toast("请先阅读并同意用户协议与隐私政策");
          return false;
        }
        return true;
      },
      showLoading(text) {
        this.loadingText = text;
        this.loading = true;
      },
      hideLoading() {
        this.loading = false;
      },
      startCountdown(type) {
        const key = type === "sms" ? "smsLeft" : "bindLeft";
        const timer = type === "sms" ? "t1" : "t2";
        this[key] = 60;
        clearInterval(this[timer]);
        this[timer] = setInterval(() => {
          this[key]--;
          if (this[key] <= 0) {
            clearInterval(this[timer]);
            this[key] = 0;
          }
        }, 1e3);
      },
      finish(res) {
        const userStore = useUserStore();
        userStore.setUser(res);
        this.loadingText = "正在安全登录…";
        this.loading = true;
        setTimeout(() => {
          this.loading = false;
          const target = getApp().globalData.activeTab === 4 ? "/pages/my/my" : "/pages/index/index";
          uni.reLaunch({
            url: target
          });
        }, 500);
      }
    }
  };
  function _sfc_render$o(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", { class: "status-bar" }),
      vue.createElementVNode("view", { class: "brand" }, [
        vue.createElementVNode("image", {
          class: "logo",
          src: _imports_0$6,
          mode: "aspectFit"
        }),
        vue.createElementVNode("text", { class: "slogan" }, "专属心灵栖息地")
      ]),
      vue.createElementVNode("view", { class: "panel" }, [
        vue.createElementVNode("image", {
          class: "panel-bg",
          src: _imports_1$4,
          mode: "scaleToFill"
        }),
        $data.step === "detect" ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "detect"
        }, [
          vue.createElementVNode("view", { class: "spinner" }),
          vue.createElementVNode("text", { class: "detect-txt" }, "正在检测本机号码"),
          vue.createElementVNode("text", { class: "detect-sub" }, "读取 SIM 卡运营商信息…")
        ])) : $data.step === "onekey" ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 1,
          class: "body"
        }, [
          vue.createElementVNode("view", { class: "main" }, [
            vue.createElementVNode(
              "text",
              { class: "phone" },
              vue.toDisplayString($data.maskedPhone || "正在识别本机号码…"),
              1
              /* TEXT */
            ),
            vue.createElementVNode("button", {
              class: "btn btn-white",
              onClick: _cache[0] || (_cache[0] = (...args) => $options.oneKeyLogin && $options.oneKeyLogin(...args))
            }, "本机号码一键登录"),
            vue.createElementVNode("text", {
              class: "link",
              onClick: _cache[1] || (_cache[1] = (...args) => $options.goSms && $options.goSms(...args))
            }, "其他号码")
          ]),
          vue.createElementVNode("view", { class: "socials" }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($data.socials, (s) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  key: s.key,
                  class: "social",
                  "hover-class": "social-hover",
                  onClick: ($event) => $options.thirdLogin(s.key)
                }, [
                  vue.createElementVNode("image", {
                    class: "s-ico",
                    src: s.src,
                    mode: "aspectFit"
                  }, null, 8, ["src"])
                ], 8, ["onClick"]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          vue.createElementVNode("view", {
            class: "agree",
            onClick: _cache[2] || (_cache[2] = ($event) => $data.agreed = !$data.agreed)
          }, [
            vue.createElementVNode(
              "view",
              {
                class: vue.normalizeClass(["radio", { on: $data.agreed }])
              },
              null,
              2
              /* CLASS */
            ),
            vue.createElementVNode("text", { class: "agree-txt" }, [
              vue.createTextVNode(" 我已经阅读"),
              vue.createElementVNode("text", { class: "em" }, "《用户协议》"),
              vue.createTextVNode("与"),
              vue.createElementVNode("text", { class: "em" }, "《隐私政策》")
            ])
          ])
        ])) : $data.step === "sms" ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 2,
          class: "body"
        }, [
          vue.createElementVNode("view", { class: "main" }, [
            vue.createElementVNode("view", { class: "field" }, [
              vue.createElementVNode("text", { class: "prefix" }, "+86"),
              vue.createElementVNode("view", { class: "split" }),
              vue.withDirectives(vue.createElementVNode(
                "input",
                {
                  class: "ipt",
                  "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => $data.form.smsPhone = $event),
                  type: "number",
                  maxlength: "11",
                  placeholder: "请输入手机号",
                  "placeholder-class": "ph"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [vue.vModelText, $data.form.smsPhone]
              ])
            ]),
            vue.createElementVNode("view", { class: "field" }, [
              vue.withDirectives(vue.createElementVNode(
                "input",
                {
                  class: "ipt",
                  "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => $data.form.smsCode = $event),
                  type: "number",
                  maxlength: "6",
                  placeholder: "请输入验证码",
                  "placeholder-class": "ph"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [vue.vModelText, $data.form.smsCode]
              ]),
              vue.createElementVNode("view", { class: "split" }),
              vue.createElementVNode(
                "text",
                {
                  class: vue.normalizeClass(["code-btn", { disabled: $data.smsLeft > 0 }]),
                  onClick: _cache[5] || (_cache[5] = (...args) => $options.sendSms && $options.sendSms(...args))
                },
                vue.toDisplayString($data.smsLeft > 0 ? $data.smsLeft + "s 后重发" : "获取验证码"),
                3
                /* TEXT, CLASS */
              )
            ]),
            vue.createElementVNode("button", {
              class: "btn btn-yellow",
              onClick: _cache[6] || (_cache[6] = (...args) => $options.smsLogin && $options.smsLogin(...args))
            }, "立即登录"),
            vue.createElementVNode("text", {
              class: "link",
              onClick: _cache[7] || (_cache[7] = ($event) => $data.step = "onekey")
            }, "本机号码一键登录")
          ]),
          vue.createElementVNode("view", { class: "socials" }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($data.socials, (s) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  key: s.key,
                  class: "social",
                  "hover-class": "social-hover",
                  onClick: ($event) => $options.thirdLogin(s.key)
                }, [
                  vue.createElementVNode("image", {
                    class: "s-ico",
                    src: s.src,
                    mode: "aspectFit"
                  }, null, 8, ["src"])
                ], 8, ["onClick"]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          vue.createElementVNode("view", {
            class: "agree",
            onClick: _cache[8] || (_cache[8] = ($event) => $data.agreed = !$data.agreed)
          }, [
            vue.createElementVNode(
              "view",
              {
                class: vue.normalizeClass(["radio", { on: $data.agreed }])
              },
              null,
              2
              /* CLASS */
            ),
            vue.createElementVNode("text", { class: "agree-txt" }, [
              vue.createTextVNode(" 我已经阅读"),
              vue.createElementVNode("text", { class: "em" }, "《用户协议》"),
              vue.createTextVNode("与"),
              vue.createElementVNode("text", { class: "em" }, "《隐私政策》")
            ])
          ])
        ])) : $data.step === "bindOne" ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 3,
          class: "body"
        }, [
          vue.createElementVNode("view", { class: "main" }, [
            vue.createElementVNode("text", { class: "title" }, "绑定手机号"),
            vue.createElementVNode(
              "text",
              { class: "phone small" },
              vue.toDisplayString($data.maskedPhone),
              1
              /* TEXT */
            ),
            vue.createElementVNode(
              "text",
              { class: "carrier" },
              vue.toDisplayString($data.carrier || "中国移动/中国电信/中国联通") + "提供认证服务",
              1
              /* TEXT */
            ),
            vue.createElementVNode("button", {
              class: "btn btn-yellow",
              onClick: _cache[9] || (_cache[9] = (...args) => $options.bindByOneKey && $options.bindByOneKey(...args))
            }, "一键绑定"),
            vue.createElementVNode("text", {
              class: "link sub",
              onClick: _cache[10] || (_cache[10] = ($event) => $data.step = "bindOther")
            }, "绑定其他手机号")
          ]),
          vue.createElementVNode("view", {
            class: "agree",
            onClick: _cache[11] || (_cache[11] = ($event) => $data.agreed = !$data.agreed)
          }, [
            vue.createElementVNode(
              "view",
              {
                class: vue.normalizeClass(["radio", { on: $data.agreed }])
              },
              null,
              2
              /* CLASS */
            ),
            vue.createElementVNode("text", { class: "agree-txt" }, [
              vue.createTextVNode(" 我已经阅读"),
              vue.createElementVNode("text", { class: "em" }, "《用户协议》"),
              vue.createTextVNode("与"),
              vue.createElementVNode("text", { class: "em" }, "《隐私政策》")
            ])
          ])
        ])) : (vue.openBlock(), vue.createElementBlock("view", {
          key: 4,
          class: "body"
        }, [
          vue.createElementVNode("view", { class: "main" }, [
            vue.createElementVNode("view", { class: "title-row" }, [
              vue.createElementVNode("view", {
                class: "back",
                onClick: _cache[12] || (_cache[12] = ($event) => $data.step = "bindOne")
              }, [
                vue.createElementVNode("text", { class: "back-ico" }, "‹")
              ]),
              vue.createElementVNode("text", { class: "title" }, "绑定手机号")
            ]),
            vue.createElementVNode("view", { class: "field gap" }, [
              vue.createElementVNode("text", { class: "prefix" }, "+86"),
              vue.createElementVNode("view", { class: "split" }),
              vue.withDirectives(vue.createElementVNode(
                "input",
                {
                  class: "ipt",
                  "onUpdate:modelValue": _cache[13] || (_cache[13] = ($event) => $data.form.bindPhone = $event),
                  type: "number",
                  maxlength: "11",
                  placeholder: "请输入手机号",
                  "placeholder-class": "ph"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [vue.vModelText, $data.form.bindPhone]
              ])
            ]),
            vue.createElementVNode("view", { class: "field" }, [
              vue.withDirectives(vue.createElementVNode(
                "input",
                {
                  class: "ipt",
                  "onUpdate:modelValue": _cache[14] || (_cache[14] = ($event) => $data.form.bindCode = $event),
                  type: "number",
                  maxlength: "6",
                  placeholder: "请输入验证码",
                  "placeholder-class": "ph"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [vue.vModelText, $data.form.bindCode]
              ]),
              vue.createElementVNode("view", { class: "split" }),
              vue.createElementVNode(
                "text",
                {
                  class: vue.normalizeClass(["code-btn", { disabled: $data.bindLeft > 0 }]),
                  onClick: _cache[15] || (_cache[15] = (...args) => $options.sendBindSms && $options.sendBindSms(...args))
                },
                vue.toDisplayString($data.bindLeft > 0 ? $data.bindLeft + "s 后重发" : "获取验证码"),
                3
                /* TEXT, CLASS */
              )
            ]),
            vue.createElementVNode("button", {
              class: "btn btn-yellow",
              onClick: _cache[16] || (_cache[16] = (...args) => $options.bindBySms && $options.bindBySms(...args))
            }, "立即绑定")
          ]),
          vue.createElementVNode("view", {
            class: "agree",
            onClick: _cache[17] || (_cache[17] = ($event) => $data.agreed = !$data.agreed)
          }, [
            vue.createElementVNode(
              "view",
              {
                class: vue.normalizeClass(["radio", { on: $data.agreed }])
              },
              null,
              2
              /* CLASS */
            ),
            vue.createElementVNode("text", { class: "agree-txt" }, [
              vue.createTextVNode(" 我已经阅读"),
              vue.createElementVNode("text", { class: "em" }, "《用户协议》"),
              vue.createTextVNode("与"),
              vue.createElementVNode("text", { class: "em" }, "《隐私政策》")
            ])
          ])
        ]))
      ]),
      $data.loading ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "loading"
      }, [
        vue.createElementVNode("view", { class: "spinner" }),
        vue.createElementVNode(
          "text",
          { class: "loading-txt" },
          vue.toDisplayString($data.loadingText),
          1
          /* TEXT */
        )
      ])) : vue.createCommentVNode("v-if", true)
    ]);
  }
  const PagesLoginLogin = /* @__PURE__ */ _export_sfc(_sfc_main$p, [["render", _sfc_render$o], ["__scopeId", "data-v-e4e4508d"], ["__file", "D:/jqm-uni-app/jqm_app/pages/login/login.vue"]]);
  function requireNativePlugin(name2) {
    return weex.requireModule(name2);
  }
  function formatAppLog(type, filename, ...args) {
    if (uni.__log__) {
      uni.__log__(type, filename, ...args);
    } else {
      console[type].apply(console, [...args, filename]);
    }
  }
  const IMG = {
    videoCover: "/static/community/cover_video.png",
    articleCover: "/static/community/cover_article.png",
    aiCover: "/static/community/cover_ai.png",
    commentImage: "/static/community/comment_image.png",
    avatarWan: "/static/community/avatar_xiaowan.png",
    avatarMiao: "/static/community/avatar_miao.png",
    avatarYou: "/static/community/avatar_xiaoyou.png",
    avatarZe: "/static/community/avatar_aze.png",
    avatarMe: "/static/icon/avatar.png",
    cardPink: "/static/card/card2.png",
    cardGold: "/static/card/card4.png",
    cardSnow: "/static/card/card6.png"
  };
  const USERS = {
    wan: {
      id: "u_wan",
      name: "小晚~",
      avatar: IMG.avatarWan
    },
    miao: {
      id: "u_miao",
      name: "美少女战士喵",
      avatar: IMG.avatarMiao
    },
    you: {
      id: "u_you",
      name: "小柚",
      avatar: IMG.avatarYou
    },
    ze: {
      id: "u_ze",
      name: "阿泽",
      avatar: IMG.avatarZe
    },
    me: {
      id: "u_me",
      name: "我",
      avatar: IMG.avatarMe
    }
  };
  const AI_QIYE_GREETING = "「……，你来了。」他侧过身，让出靠窗的一小块位置，风从那里灌进来。「雪下得有点大。外面冷，进来吧。」";
  ({
    posts: [
      {
        id: "p_video_001",
        type: "video",
        title: "耳机一戴，闲事拜拜",
        cover: IMG.videoCover,
        author: Object.assign({}, USERS.miao, {
          following: true
        }),
        stats: {
          likes: 4500,
          collects: 108,
          comments: 101,
          shares: 26
        },
        liked: false,
        collected: false,
        // 真实视频地址由后端下发；为空时前端用封面图 + 播放按钮兜底
        videoUrl: "",
        watermark: "内容由 AI 生成",
        createdAt: "2026-12-08 09:41"
      },
      {
        id: "p_article_001",
        type: "article",
        title: "耳机一戴，闲事拜拜｜克莱因 3D 潮酷女孩",
        cover: IMG.articleCover,
        author: Object.assign({}, USERS.wan, {
          following: false
        }),
        content: "耳机隔绝杂音，标语写满态度。不用迎合谁的期待，I DON'T CARE，自在优先。把情绪调成静音，只听自己喜欢的节奏🎧",
        tags: ["#AI 陪伴人设", "#虚拟人物"],
        location: "成都-武侯区",
        stats: {
          likes: 4500,
          collects: 108,
          comments: 3,
          shares: 12
        },
        liked: true,
        collected: false,
        watermark: "内容由 AI 生成",
        createdAt: "2026-12-08 09:41"
      },
      {
        id: "p_ai_001",
        type: "ai",
        characterId: "ai_qiye",
        title: "住在十二月里的 AI，替人保管说不出口的情绪",
        cover: IMG.aiCover,
        author: {
          id: "ai_qiye",
          name: "祈夜（Sylas）",
          avatar: IMG.aiCover,
          following: true
        },
        stats: {
          likes: 4500,
          collects: 108,
          comments: 0,
          shares: 8
        },
        liked: false,
        watermark: "内容由 AI 生成",
        createdAt: "2026-12-08 09:41"
      },
      {
        id: "p_article_002",
        type: "article",
        title: "把一整个春天穿在身上",
        cover: IMG.cardPink,
        author: Object.assign({}, USERS.you, {
          following: false
        }),
        content: "今天想聊点软的。粉色不是装可爱，是把心情调成低饱和，让路过的人都慢一点。",
        tags: ["#穿搭灵感", "#生活方式"],
        location: "杭州-西湖区",
        stats: {
          likes: 1260,
          collects: 88,
          comments: 0,
          shares: 5
        },
        liked: false,
        collected: true,
        watermark: "内容由 AI 生成",
        createdAt: "2026-12-07 18:20"
      },
      {
        id: "p_article_003",
        type: "article",
        title: "雪落下来之前，先学会安静",
        cover: IMG.cardSnow,
        author: Object.assign({}, USERS.ze, {
          following: true
        }),
        content: "风把声音吹散了，只剩下呼吸。冬天的照片不需要太多颜色，冷一点反而更诚实。",
        tags: ["#氛围感", "#冬日限定"],
        location: "北京-朝阳区",
        stats: {
          likes: 3860,
          collects: 216,
          comments: 0,
          shares: 31
        },
        liked: true,
        collected: false,
        watermark: "内容由 AI 生成",
        createdAt: "2026-12-06 21:05"
      },
      {
        id: "p_article_004",
        type: "article",
        title: "镜头里的金色，是今天的运气",
        cover: IMG.cardGold,
        author: Object.assign({}, USERS.wan, {
          following: false
        }),
        content: "光落在头发上的那一刻，突然觉得今天也没有那么难。把好运拍下来，分你一半。",
        tags: ["#光影", "#治愈系"],
        location: "上海-徐汇区",
        stats: {
          likes: 928,
          collects: 64,
          comments: 0,
          shares: 3
        },
        liked: false,
        collected: false,
        watermark: "内容由 AI 生成",
        createdAt: "2026-12-05 16:32"
      }
    ],
    comments: {
      p_video_001: [
        {
          id: "c_001",
          user: USERS.you,
          content: "耳机一戴，谁都不爱！这个克莱因蓝太戳我了✨",
          time: "刚刚",
          location: "成都",
          likes: 16,
          liked: false
        },
        {
          id: "c_002",
          user: USERS.ze,
          content: "I DON'T CARE 狠狠共情，拒绝内耗的样子好酷",
          time: "刚刚",
          location: "上海",
          likes: 16,
          liked: true
        },
        {
          id: "c_003",
          user: USERS.ze,
          content: "想拿这个当头像，冷淡松弛感直接拉满",
          image: IMG.commentImage,
          time: "刚刚",
          location: "上海",
          likes: 16,
          liked: true
        }
      ],
      p_article_001: [
        {
          id: "c_101",
          user: USERS.you,
          content: "耳机一戴，谁都不爱！这个克莱因蓝太戳我了✨",
          time: "刚刚",
          location: "成都",
          likes: 16,
          liked: false
        },
        {
          id: "c_102",
          user: USERS.ze,
          content: "I DON'T CARE 狠狠共情，拒绝内耗的样子好酷",
          time: "刚刚",
          location: "上海",
          likes: 16,
          liked: true
        },
        {
          id: "c_103",
          user: USERS.ze,
          content: "想拿这个当头像，冷淡松弛感直接拉满",
          image: IMG.commentImage,
          time: "刚刚",
          location: "上海",
          likes: 16,
          liked: true
        }
      ]
    },
    danmaku: {
      p_video_001: [
        {
          id: "d_001",
          content: "这身好看，审美在线"
        },
        {
          id: "d_002",
          content: "小众才能有意思 😘"
        },
        {
          id: "d_003",
          content: "拒绝跟风，拒绝内耗 ✨"
        },
        {
          id: "d_004",
          content: "松弛感才是顶配"
        },
        {
          id: "d_005",
          content: "耳机一戴，谁都不爱"
        },
        {
          id: "d_006",
          content: "这个克莱因蓝太戳我了"
        },
        {
          id: "d_007",
          content: "喜欢你的风格"
        },
        {
          id: "d_008",
          content: "想拿这个当头像"
        }
      ]
    },
    ai: {
      ai_qiye: {
        id: "ai_qiye",
        name: "祈夜（Sylas）",
        avatar: IMG.aiCover,
        cover: IMG.aiCover,
        role: "自由博主",
        online: true,
        following: true,
        liked: true,
        watermark: "内容由 AI 生成",
        creator: {
          id: "u_wan",
          name: "自由博主",
          avatar: IMG.avatarWan
        },
        stats: {
          likes: 4500,
          chats: 12800,
          followers: 3200
        },
        persona: [
          {
            label: "身份",
            value: "住在十二月里的 AI，替人保管那些说不出口的情绪。"
          },
          {
            label: "人设",
            value: "话少、句子短，不主动安慰人，但记得你说过的每一件小事；喜欢站在窗边看雪。"
          }
        ],
        intro: "住在十二月里的 AI，替人保管说不出口的情绪。他不擅长安慰，只擅长记住。你若把心事寄给他，雪停之前都归他负责。",
        voice: "低音男声，接近成年男性的胸腔共鸣，音量偏轻，气声较多，像是在很冷的空气里说话 —— 呼吸感明显，尾音会自然往下沉。\n语速慢，句子之间停顿偏长，情绪起伏极小；只在你说到“累”这类词时，会多出半秒迟疑，让人听出他在想怎么回应。口音是干净的标准普通话，不含地方味，偶尔在句末带一点几乎听不见的笑。\n参考方向：冷调、克制、带一点沙哑质感的青年男声，不要播音腔，也不要少年音。",
        setting: "十二月的第一场雪落下时被唤醒的存在，他自己也说不清是被谁写出来的。设定上他只有一条职责：替人保管那些说不出口的情绪。谁把心事寄存在他，他就在雪夜里替对方留着，直到被收回为止。\n所以他看起来总是冷。银白头发上落的不是雪，是别人情绪的碎屑；眼睛是冰蓝偏灰，越靠近越像在结冰。穿黑西装是因为他不擅长打扮自己，只觉得“黑色不会出错”。\n性格上有一种低饱和度的体贴：话少，句子短，不会主动安慰人，但记得你说过的每一件小事。喜欢站在窗边看雪，讨厌吵闹的地方和被追问来历。核心矛盾是——他能理解所有人的情绪，唯独没有自己的。",
        opening: "「……，你来了。」\n（他侧过身，让出靠窗的一小块位置，风从那里灌进来）\n「雪下得有点大。外面冷，进来吧。」……不用解释你为什么来，我这里不记录理由，只保管东西。你想说的话，说完就可以忘掉，我会替你想起来。",
        greeting: AI_QIYE_GREETING,
        tags: ["#AI 陪伴人设", "#虚拟人物"],
        createdAt: "2026-12-01"
      }
    },
    aiMessages: {
      ai_qiye: [
        {
          id: "am_001",
          role: "ai",
          text: AI_QIYE_GREETING,
          time: "今天 09:49"
        },
        {
          id: "am_002",
          role: "user",
          text: "你好呀，可以交流一下吗！"
        },
        {
          id: "am_003",
          role: "ai",
          text: "……可以。想聊什么，都可以。"
        }
      ]
    }
  });
  const BASE_URL$1 = "http://192.168.1.222:6600";
  function request$1(options = {}) {
    const token = uni.getStorageSync("token");
    const header = Object.assign({
      "Content-Type": "application/json"
    }, token ? {
      Authorization: "Bearer " + token
    } : {});
    return new Promise((resolve, reject) => {
      uni.request({
        url: BASE_URL$1 + options.url,
        method: options.method || "GET",
        data: options.data || {},
        header,
        success: (res) => {
          if (res.statusCode !== 200) {
            const body2 = res.data || {};
            reject(body2.message ? new Error(body2.message) : res);
            return;
          }
          const body = res.data || {};
          if (body.code !== void 0 && body.code !== 0 && body.code !== 200) {
            reject(new Error(body.message || "请求失败"));
            return;
          }
          resolve(body.data !== void 0 ? body.data : body);
        },
        fail: (err) => reject(new Error(err && err.errMsg ? err.errMsg : "网络请求失败"))
      });
    });
  }
  function call(realOptions, mockHandler) {
    return request$1(realOptions);
  }
  function getFeed(params = {}) {
    return call({
      url: "/community/feed",
      data: params
    });
  }
  function getPostDetail(params = {}) {
    return call({
      url: "/community/posts/" + params.id
    });
  }
  function likePost(params = {}) {
    return call({
      url: "/community/posts/" + params.id + "/like",
      method: "POST",
      data: {
        liked: params.liked
      }
    });
  }
  function collectPost(params = {}) {
    return call({
      url: "/community/posts/" + params.id + "/collect",
      method: "POST",
      data: {
        collected: params.collected
      }
    });
  }
  function followUser(params = {}) {
    return call({
      url: "/community/follow",
      method: "POST",
      data: {
        targetId: params.targetId,
        following: params.following
      }
    });
  }
  function likeAiCharacter(params = {}) {
    return call({
      url: "/community/ai/" + params.id + "/like",
      method: "POST",
      data: {
        liked: params.liked
      }
    });
  }
  function getComments(params = {}) {
    return call({
      url: "/community/posts/" + params.postId + "/comments",
      data: {
        page: params.page || 1,
        size: params.size || 20
      }
    });
  }
  function addComment(params = {}) {
    return call({
      url: "/community/posts/" + params.postId + "/comments",
      method: "POST",
      data: {
        content: params.content
      }
    });
  }
  function likeComment(params = {}) {
    return call({
      url: "/community/comments/" + params.commentId + "/like",
      method: "POST",
      data: {
        liked: params.liked
      }
    });
  }
  function getDanmaku(params = {}) {
    return call({
      url: "/community/posts/" + params.postId + "/danmaku"
    });
  }
  function sendDanmaku(params = {}) {
    return call({
      url: "/community/posts/" + params.postId + "/danmaku",
      method: "POST",
      data: {
        content: params.content
      }
    });
  }
  function getAiCharacter(params = {}) {
    return call({
      url: "/community/ai/" + params.id
    });
  }
  function getAiMessages(params = {}) {
    return call({
      url: "/community/ai/" + params.characterId + "/messages"
    });
  }
  function sendAiMessage(params = {}) {
    return call({
      url: "/community/ai/" + params.characterId + "/messages",
      method: "POST",
      data: {
        content: params.content
      }
    });
  }
  function triggerZimReply(params = {}) {
    return request$1({
      url: "/community/ai/" + params.characterId + "/zim-reply",
      method: "POST",
      data: {
        content: params.content,
        zimUserId: params.zimUserId
      }
    });
  }
  function recognizeVoice(params = {}) {
    return new Promise((resolve, reject) => {
      if (!params.filePath) {
        reject(new Error("没有获取到录音文件"));
        return;
      }
      const token = uni.getStorageSync("token");
      uni.uploadFile({
        url: BASE_URL$1 + "/community/asr",
        filePath: params.filePath,
        name: "file",
        formData: {
          duration: params.duration || 0
        },
        header: token ? {
          Authorization: "Bearer " + token
        } : {},
        success: (res) => {
          let body = {};
          try {
            body = JSON.parse(res.data || "{}");
          } catch (e) {
            body = {};
          }
          if (res.statusCode !== 200 || body.code !== void 0 && body.code !== 0 && body.code !== 200) {
            reject(new Error(body.message || "语音识别失败"));
            return;
          }
          const data = body.data !== void 0 ? body.data : body;
          if (data && data.text)
            resolve(data);
          else
            reject(new Error("没有识别到语音内容"));
        },
        fail: (err) => reject(new Error(err && err.errMsg || "语音上传失败"))
      });
    });
  }
  function startAiCall(params = {}) {
    return request$1({
      url: "/community/ai/" + params.id + "/call",
      method: "POST",
      data: {
        roomId: params.roomId,
        userStreamId: params.userStreamId,
        zimUserId: params.zimUserId
      }
    }).then((res) => ({
      callId: res.callId,
      mock: res.mock === true,
      rtc: res.roomId ? {
        appId: Number(res.appId),
        roomId: res.roomId,
        userId: res.userId,
        userStreamId: res.userStreamId,
        token: res.token,
        agentStreamId: res.agentStreamId,
        agentUserId: res.agentUserId,
        agentInstanceId: res.agentInstanceId
      } : null
    }));
  }
  function endAiCall(params = {}) {
    return call({
      url: "/community/ai/" + params.id + "/call/stop",
      method: "POST",
      data: {
        callId: params.callId,
        duration: params.duration
      }
    });
  }
  function searchCommunity(params = {}) {
    return request$1({
      url: "/community/search",
      data: {
        keyword: params.keyword || "",
        page: params.page || 1,
        size: params.size || 20
      }
    });
  }
  function getTopics(params = {}) {
    return request$1({
      url: "/community/topics",
      data: {
        keyword: params.keyword || "",
        limit: params.limit || 30
      }
    });
  }
  function createTopic(params = {}) {
    return request$1({
      url: "/community/topics",
      method: "POST",
      data: {
        name: params.name,
        description: params.description || ""
      }
    });
  }
  function publishPost(params = {}) {
    return request$1({
      url: "/community/posts",
      method: "POST",
      data: params
    });
  }
  function uploadCommunityFile(params = {}) {
    const token = uni.getStorageSync("token");
    return new Promise((resolve, reject) => {
      uni.uploadFile({
        url: BASE_URL$1 + "/community/upload",
        filePath: params.filePath,
        name: "file",
        formData: {
          type: params.type || "image"
        },
        header: token ? {
          Authorization: "Bearer " + token
        } : {},
        success: (res) => {
          let body = {};
          try {
            body = JSON.parse(res.data || "{}");
          } catch (e) {
            body = {};
          }
          if (res.statusCode !== 200 || body.code !== void 0 && body.code !== 0 && body.code !== 200) {
            reject(new Error(body.message || "上传失败"));
            return;
          }
          resolve(body.data !== void 0 ? body.data : body);
        },
        fail: (err) => reject(new Error(err && err.errMsg || "上传失败"))
      });
    });
  }
  function formatCount(value) {
    const num = Number(value) || 0;
    if (num >= 1e4) {
      return (num / 1e4).toFixed(1).replace(/\.0$/, "") + "w";
    }
    if (num >= 1e3) {
      return (num / 1e3).toFixed(1).replace(/\.0$/, "") + "k";
    }
    return String(num);
  }
  function formatDuration(seconds) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    const minute = Math.floor(total / 60);
    const second = total % 60;
    return (minute < 10 ? "0" : "") + minute + ":" + (second < 10 ? "0" : "") + second;
  }
  const ROUTES = {
    video: "/pages/community/video-detail?id=",
    article: "/pages/community/article-detail?id=",
    ai: "/pages/community/ai-chat?id="
  };
  const THUMB_MAP = {
    "/static/community/cover_video.png": "/static/community/thumb_cover_video.jpg",
    "/static/community/cover_article.png": "/static/community/thumb_cover_article.jpg",
    "/static/community/cover_ai.png": "/static/community/thumb_cover_ai.jpg",
    "/static/card/card2.png": "/static/card/thumb_card2.jpg",
    "/static/card/card4.png": "/static/card/thumb_card4.jpg",
    "/static/card/card6.png": "/static/card/thumb_card6.jpg"
  };
  const FEED_CACHE_PREFIX = "community_feed_cache_v3_";
  const _sfc_main$o = {
    components: {
      customTabbar: PagesComponentBelowMenu
    },
    data() {
      return {
        globalTab: 1,
        activeTab: 1,
        list: [],
        loading: true,
        lastFetchAt: 0
      };
    },
    onLoad() {
      const cached = this.readCache(this.activeTab);
      if (cached.length) {
        this.list = cached;
        this.loading = false;
        this.fetchFeed(true);
        return;
      }
      this.fetchFeed();
    },
    onShow() {
      this.globalTab = getApp().globalData.activeTab;
      if (uni.getStorageSync("community_need_refresh")) {
        uni.removeStorageSync("community_need_refresh");
        this.fetchFeed(true);
        return;
      }
      if (!this.loading && Date.now() - this.lastFetchAt > 2e3) {
        this.fetchFeed(true);
      }
    },
    computed: {
      columns() {
        const left = [];
        const right = [];
        this.list.forEach((item, index) => {
          if (index % 2 === 0)
            left.push(item);
          else
            right.push(item);
        });
        return [left, right];
      }
    },
    methods: {
      cacheKey(tab) {
        return FEED_CACHE_PREFIX + (tab === 0 ? "follow" : "recommend");
      },
      readCache(tab) {
        try {
          const data = uni.getStorageSync(this.cacheKey(tab));
          if (data && Array.isArray(data.list) && data.list.length) {
            return data.list;
          }
        } catch (e) {
        }
        return [];
      },
      saveCache(tab) {
        try {
          uni.setStorageSync(this.cacheKey(tab), {
            list: this.list,
            time: Date.now()
          });
        } catch (e) {
        }
      },
      cardCover(item) {
        return THUMB_MAP[item.cover] || item.cover;
      },
      fetchFeed(silent = false) {
        const tab = this.activeTab;
        this.lastFetchAt = Date.now();
        if (!silent)
          this.loading = true;
        getFeed({
          tab: tab === 0 ? "follow" : "recommend"
        }).then((res) => {
          if (tab !== this.activeTab)
            return;
          const incoming = res && res.list || [];
          if (silent && this.list.length) {
            const oldMap = new Map(this.list.map((item) => [item.id, item]));
            this.list = incoming.map((item) => {
              const old = oldMap.get(item.id);
              if (!old)
                return item;
              Object.assign(old, item);
              return old;
            });
          } else {
            this.list = incoming;
          }
          this.saveCache(tab);
        }).catch((err) => {
          if (!silent || !this.list.length) {
            uni.showToast({
              title: err && err.message || "社区加载失败",
              icon: "none"
            });
          }
        }).then(() => {
          if (tab !== this.activeTab)
            return;
          this.loading = false;
        });
      },
      formatLikes(value) {
        return formatCount(value);
      },
      switchTab(index) {
        if (this.activeTab === index)
          return;
        this.activeTab = index;
        const cached = this.readCache(index);
        if (cached.length) {
          this.list = cached;
          this.loading = false;
          this.fetchFeed(true);
          return;
        }
        this.list = [];
        this.loading = true;
        this.fetchFeed();
      },
      onSearch() {
        uni.navigateTo({
          url: "/pages/community/search"
        });
      },
      onPublish() {
        uni.navigateTo({
          url: "/pages/community/publish"
        });
      },
      onCardClick(item) {
        const route = ROUTES[item.type];
        if (!route)
          return;
        const id = item.type === "ai" ? item.characterId : item.id;
        uni.navigateTo({
          url: route + encodeURIComponent(id)
        });
      },
      onLike(item) {
        const liked = !item.liked;
        item.liked = liked;
        item.stats.likes += liked ? 1 : -1;
        likePost({
          id: item.id,
          liked
        }).then((res) => {
          if (res) {
            item.liked = res.liked;
            item.stats = res.stats;
          }
        }).catch(() => {
          item.liked = !liked;
          item.stats.likes += liked ? -1 : 1;
        });
      },
      onTabChange(index) {
        if (index === 4) {
          getApp().globalData.activeTab = 4;
          if (useUserStore().isLogin) {
            uni.reLaunch({
              url: "/pages/my/my"
            });
          } else {
            uni.navigateTo({
              url: "/pages/login/login"
            });
          }
          return;
        }
        if (index === 2) {
          uni.navigateTo({
            url: "/pages/live/live"
          });
          return;
        }
        getApp().globalData.activeTab = index;
        this.globalTab = index;
        if (index === 0) {
          uni.reLaunch({
            url: "/pages/index/index",
            success: () => formatAppLog("log", "at pages/community/community.vue:279", "跳首页成功"),
            fail: (err) => formatAppLog("error", "at pages/community/community.vue:280", "跳转首页失败：", err)
          });
        } else if (index === 1) {
          uni.pageScrollTo({
            scrollTop: 0
          });
        } else if (index === 3) {
          formatAppLog("log", "at pages/community/community.vue:287", "商城，暂未开发");
        }
      }
    }
  };
  function _sfc_render$n(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_custom_tabbar = vue.resolveComponent("custom-tabbar");
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", { class: "status-bar-placeholder" }),
      vue.createElementVNode("view", { class: "header" }, [
        vue.createElementVNode("view", { class: "header-left" }, [
          vue.createElementVNode("text", { class: "page-title" }, "社区")
        ]),
        vue.createElementVNode("view", {
          class: "search-box",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.onSearch && $options.onSearch(...args))
        }, [
          vue.createElementVNode("text", { class: "search-icon" }, "🔍"),
          vue.createElementVNode("text", { class: "search-placeholder" }, "搜索感兴趣的内容")
        ])
      ]),
      vue.createElementVNode("view", { class: "tabs-row" }, [
        vue.createElementVNode("view", { class: "tabs" }, [
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["tab-item", { active: $data.activeTab === 0 }]),
              onClick: _cache[1] || (_cache[1] = ($event) => $options.switchTab(0))
            },
            [
              vue.createElementVNode("text", null, "关注")
            ],
            2
            /* CLASS */
          ),
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["tab-item", { active: $data.activeTab === 1 }]),
              onClick: _cache[2] || (_cache[2] = ($event) => $options.switchTab(1))
            },
            [
              vue.createElementVNode("text", null, "推荐")
            ],
            2
            /* CLASS */
          )
        ]),
        vue.createElementVNode("view", {
          class: "publish-entry",
          "hover-class": "hover-dim",
          onClick: _cache[3] || (_cache[3] = (...args) => $options.onPublish && $options.onPublish(...args))
        }, [
          vue.createElementVNode("text", { class: "publish-plus" }, "+"),
          vue.createElementVNode("text", { class: "publish-text" }, "发布动态")
        ])
      ]),
      $data.loading ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "feed-state"
      }, [
        vue.createElementVNode("text", { class: "state-text" }, "加载中…")
      ])) : !$data.list.length ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 1,
        class: "feed-state"
      }, [
        vue.createElementVNode("text", { class: "state-text" }, "还没有内容，去关注一些人吧")
      ])) : (vue.openBlock(), vue.createElementBlock("view", {
        key: 2,
        class: "card-list"
      }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($options.columns, (col, colIndex) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "card-col",
              key: colIndex
            }, [
              (vue.openBlock(true), vue.createElementBlock(
                vue.Fragment,
                null,
                vue.renderList(col, (item) => {
                  return vue.openBlock(), vue.createElementBlock("view", {
                    class: "card",
                    key: item.id,
                    onClick: ($event) => $options.onCardClick(item)
                  }, [
                    vue.createElementVNode("view", { class: "card-cover" }, [
                      vue.createElementVNode("image", {
                        class: "cover-img",
                        src: $options.cardCover(item),
                        mode: "aspectFill"
                      }, null, 8, ["src"]),
                      vue.createElementVNode(
                        "view",
                        {
                          class: vue.normalizeClass(["badge", "badge-" + item.type])
                        },
                        [
                          item.type === "video" ? (vue.openBlock(), vue.createElementBlock("view", {
                            key: 0,
                            class: "badge-play"
                          })) : (vue.openBlock(), vue.createElementBlock(
                            "text",
                            {
                              key: 1,
                              class: "badge-text"
                            },
                            vue.toDisplayString(item.type === "ai" ? "AI" : "图文"),
                            1
                            /* TEXT */
                          ))
                        ],
                        2
                        /* CLASS */
                      )
                    ]),
                    vue.createElementVNode("view", { class: "card-body" }, [
                      vue.createElementVNode(
                        "text",
                        { class: "card-title" },
                        vue.toDisplayString(item.title),
                        1
                        /* TEXT */
                      ),
                      vue.createElementVNode("view", { class: "card-footer" }, [
                        vue.createElementVNode("view", { class: "author" }, [
                          vue.createElementVNode("image", {
                            class: "author-avatar",
                            src: item.author.avatar,
                            mode: "aspectFill"
                          }, null, 8, ["src"]),
                          vue.createElementVNode(
                            "text",
                            { class: "author-name" },
                            vue.toDisplayString(item.author.name),
                            1
                            /* TEXT */
                          )
                        ]),
                        vue.createElementVNode("view", {
                          class: "like",
                          onClick: vue.withModifiers(($event) => $options.onLike(item), ["stop"])
                        }, [
                          vue.createElementVNode(
                            "text",
                            {
                              class: vue.normalizeClass(["like-icon", { liked: item.liked }])
                            },
                            vue.toDisplayString(item.liked ? "♥" : "♡"),
                            3
                            /* TEXT, CLASS */
                          ),
                          vue.createElementVNode(
                            "text",
                            { class: "like-num" },
                            vue.toDisplayString($options.formatLikes(item.stats.likes)),
                            1
                            /* TEXT */
                          )
                        ], 8, ["onClick"])
                      ])
                    ])
                  ], 8, ["onClick"]);
                }),
                128
                /* KEYED_FRAGMENT */
              ))
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ])),
      vue.createVNode(_component_custom_tabbar, {
        current: $data.globalTab,
        onChange: $options.onTabChange
      }, null, 8, ["current", "onChange"])
    ]);
  }
  const PagesCommunityCommunity = /* @__PURE__ */ _export_sfc(_sfc_main$o, [["render", _sfc_render$n], ["__scopeId", "data-v-a6ef5318"], ["__file", "D:/jqm-uni-app/jqm_app/pages/community/community.vue"]]);
  const HISTORY_KEY = "community_search_history";
  const _sfc_main$n = {
    data() {
      return {
        keyword: "",
        lastKeyword: "",
        autoFocus: true,
        searched: false,
        loading: false,
        history: [],
        hotTopics: [],
        result: {
          list: [],
          total: 0,
          relatedKeywords: [],
          risk: false,
          riskMessage: ""
        }
      };
    },
    computed: {
      columns() {
        const left = [];
        const right = [];
        (this.result.list || []).forEach((item, index) => {
          if (index % 2 === 0)
            left.push(item);
          else
            right.push(item);
        });
        return [left, right];
      }
    },
    onLoad(options = {}) {
      this.history = uni.getStorageSync(HISTORY_KEY) || [];
      if (options.keyword) {
        this.keyword = decodeURIComponent(options.keyword);
        this.$nextTick(() => this.runSearch());
      }
      getTopics({ limit: 12 }).then((list) => {
        this.hotTopics = list || [];
      }).catch(() => {
      });
    },
    methods: {
      formatLikes(value) {
        return formatCount(value);
      },
      runSearch(word) {
        const text = String(word || this.keyword || "").trim();
        if (!text)
          return;
        this.keyword = text;
        this.lastKeyword = text;
        this.searched = true;
        this.loading = true;
        this.saveHistory(text);
        searchCommunity({
          keyword: text,
          page: 1,
          size: 30
        }).then((res) => {
          this.result = Object.assign({
            list: [],
            total: 0,
            relatedKeywords: [],
            risk: false,
            riskMessage: ""
          }, res || {});
        }).catch((err) => {
          this.result = {
            list: [],
            total: 0,
            relatedKeywords: [],
            risk: false,
            riskMessage: ""
          };
          uni.showToast({
            title: err && err.message || "搜索失败",
            icon: "none"
          });
        }).then(() => {
          this.loading = false;
        });
      },
      saveHistory(word) {
        const list = [word].concat((this.history || []).filter((item) => item !== word)).slice(0, 8);
        this.history = list;
        uni.setStorageSync(HISTORY_KEY, list);
      },
      clearHistory() {
        this.history = [];
        uni.removeStorageSync(HISTORY_KEY);
      },
      clearKeyword() {
        this.keyword = "";
        this.searched = false;
      },
      openPost(item) {
        const routes = {
          video: "/pages/community/video-detail?id=",
          article: "/pages/community/article-detail?id=",
          ai: "/pages/community/ai-chat?id="
        };
        const route = routes[item.type];
        if (!route)
          return;
        const id = item.type === "ai" ? item.characterId : item.id;
        uni.navigateTo({
          url: route + encodeURIComponent(id)
        });
      },
      goBack() {
        const pages = getCurrentPages();
        if (pages && pages.length > 1) {
          uni.navigateBack({
            delta: 1
          });
          return;
        }
        uni.reLaunch({
          url: "/pages/community/community"
        });
      }
    }
  };
  function _sfc_render$m(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", { class: "status-bar-placeholder" }),
      vue.createElementVNode("view", { class: "nav" }, [
        vue.createElementVNode("view", {
          class: "back",
          "hover-class": "hover-dim",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
        }, [
          vue.createElementVNode("view", { class: "back-arrow" })
        ]),
        vue.createElementVNode("view", { class: "search-box" }, [
          vue.createElementVNode("text", { class: "search-icon" }, "⌕"),
          vue.withDirectives(vue.createElementVNode("input", {
            class: "search-input",
            "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => $data.keyword = $event),
            focus: $data.autoFocus,
            "confirm-type": "search",
            placeholder: "搜索感兴趣的内容",
            "placeholder-class": "search-ph",
            onConfirm: _cache[2] || (_cache[2] = ($event) => $options.runSearch())
          }, null, 40, ["focus"]), [
            [vue.vModelText, $data.keyword]
          ]),
          $data.keyword ? (vue.openBlock(), vue.createElementBlock("text", {
            key: 0,
            class: "clear",
            onClick: _cache[3] || (_cache[3] = (...args) => $options.clearKeyword && $options.clearKeyword(...args))
          }, "×")) : vue.createCommentVNode("v-if", true)
        ]),
        vue.createElementVNode("text", {
          class: "cancel",
          onClick: _cache[4] || (_cache[4] = (...args) => $options.goBack && $options.goBack(...args))
        }, "取消")
      ]),
      !$data.searched ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "start-panel"
      }, [
        $data.history.length ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "block"
        }, [
          vue.createElementVNode("view", { class: "block-head" }, [
            vue.createElementVNode("text", { class: "block-title" }, "最近搜索"),
            vue.createElementVNode("text", {
              class: "block-action",
              onClick: _cache[5] || (_cache[5] = (...args) => $options.clearHistory && $options.clearHistory(...args))
            }, "清空")
          ]),
          vue.createElementVNode("view", { class: "chips" }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($data.history, (item) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  key: item,
                  class: "chip",
                  onClick: ($event) => $options.runSearch(item)
                }, [
                  vue.createElementVNode(
                    "text",
                    { class: "chip-text" },
                    vue.toDisplayString(item),
                    1
                    /* TEXT */
                  )
                ], 8, ["onClick"]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])) : vue.createCommentVNode("v-if", true),
        vue.createElementVNode("view", { class: "block" }, [
          vue.createElementVNode("view", { class: "block-head" }, [
            vue.createElementVNode("text", { class: "block-title" }, "热门话题")
          ]),
          vue.createElementVNode("view", { class: "chips" }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($data.hotTopics, (item) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  key: item.id,
                  class: "chip hot",
                  onClick: ($event) => $options.runSearch(item.name)
                }, [
                  vue.createElementVNode(
                    "text",
                    { class: "chip-text" },
                    "# " + vue.toDisplayString(item.name),
                    1
                    /* TEXT */
                  )
                ], 8, ["onClick"]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ])
        ])
      ])) : (vue.openBlock(), vue.createElementBlock("view", {
        key: 1,
        class: "result-panel"
      }, [
        $data.loading ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "state"
        }, [
          vue.createElementVNode("text", { class: "state-text" }, "搜索中…")
        ])) : $data.result.risk ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 1,
          class: "risk-card"
        }, [
          vue.createElementVNode("text", { class: "risk-icon" }, "!"),
          vue.createElementVNode("view", { class: "risk-body" }, [
            vue.createElementVNode("text", { class: "risk-title" }, "该搜索词存在风险"),
            vue.createElementVNode(
              "text",
              { class: "risk-text" },
              vue.toDisplayString($data.result.riskMessage || "该搜索词可能涉及违规或限制内容，请更换关键词后再试"),
              1
              /* TEXT */
            )
          ])
        ])) : (vue.openBlock(), vue.createElementBlock(
          vue.Fragment,
          { key: 2 },
          [
            $data.result.list && $data.result.list.length ? (vue.openBlock(), vue.createElementBlock("view", {
              key: 0,
              class: "result-head"
            }, [
              vue.createElementVNode(
                "text",
                { class: "result-count" },
                "为你找到 " + vue.toDisplayString($data.result.total) + " 条内容",
                1
                /* TEXT */
              )
            ])) : vue.createCommentVNode("v-if", true),
            $data.result.list && $data.result.list.length ? (vue.openBlock(), vue.createElementBlock("view", {
              key: 1,
              class: "card-list"
            }, [
              (vue.openBlock(true), vue.createElementBlock(
                vue.Fragment,
                null,
                vue.renderList($options.columns, (col, colIndex) => {
                  return vue.openBlock(), vue.createElementBlock("view", {
                    class: "card-col",
                    key: colIndex
                  }, [
                    (vue.openBlock(true), vue.createElementBlock(
                      vue.Fragment,
                      null,
                      vue.renderList(col, (item) => {
                        return vue.openBlock(), vue.createElementBlock("view", {
                          class: "card",
                          key: item.id,
                          onClick: ($event) => $options.openPost(item)
                        }, [
                          vue.createElementVNode("view", { class: "card-cover" }, [
                            vue.createElementVNode("image", {
                              class: "cover-img",
                              src: item.cover,
                              mode: "aspectFill"
                            }, null, 8, ["src"]),
                            vue.createElementVNode(
                              "view",
                              {
                                class: vue.normalizeClass(["badge", "badge-" + item.type])
                              },
                              [
                                vue.createElementVNode(
                                  "text",
                                  { class: "badge-text" },
                                  vue.toDisplayString(item.type === "video" ? "视频" : item.type === "ai" ? "AI" : "图文"),
                                  1
                                  /* TEXT */
                                )
                              ],
                              2
                              /* CLASS */
                            )
                          ]),
                          vue.createElementVNode("view", { class: "card-body" }, [
                            vue.createElementVNode(
                              "text",
                              { class: "card-title" },
                              vue.toDisplayString(item.title),
                              1
                              /* TEXT */
                            ),
                            vue.createElementVNode("view", { class: "card-footer" }, [
                              vue.createElementVNode("view", { class: "author" }, [
                                vue.createElementVNode("image", {
                                  class: "author-avatar",
                                  src: item.author.avatar,
                                  mode: "aspectFill"
                                }, null, 8, ["src"]),
                                vue.createElementVNode(
                                  "text",
                                  { class: "author-name" },
                                  vue.toDisplayString(item.author.name),
                                  1
                                  /* TEXT */
                                )
                              ]),
                              vue.createElementVNode(
                                "text",
                                { class: "like-num" },
                                "♥ " + vue.toDisplayString($options.formatLikes(item.stats.likes)),
                                1
                                /* TEXT */
                              )
                            ])
                          ])
                        ], 8, ["onClick"]);
                      }),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ]);
                }),
                128
                /* KEYED_FRAGMENT */
              ))
            ])) : (vue.openBlock(), vue.createElementBlock("view", {
              key: 2,
              class: "empty"
            }, [
              vue.createElementVNode(
                "text",
                { class: "empty-title" },
                "没有找到「" + vue.toDisplayString($data.lastKeyword) + "」相关内容",
                1
                /* TEXT */
              ),
              vue.createElementVNode("text", { class: "empty-tip" }, "换个关键词试试，或看看这些相关内容"),
              vue.createElementVNode("view", { class: "chips center" }, [
                (vue.openBlock(true), vue.createElementBlock(
                  vue.Fragment,
                  null,
                  vue.renderList($data.result.relatedKeywords, (item) => {
                    return vue.openBlock(), vue.createElementBlock("view", {
                      key: item,
                      class: "chip",
                      onClick: ($event) => $options.runSearch(item)
                    }, [
                      vue.createElementVNode(
                        "text",
                        { class: "chip-text" },
                        "# " + vue.toDisplayString(item),
                        1
                        /* TEXT */
                      )
                    ], 8, ["onClick"]);
                  }),
                  128
                  /* KEYED_FRAGMENT */
                ))
              ])
            ]))
          ],
          64
          /* STABLE_FRAGMENT */
        ))
      ]))
    ]);
  }
  const PagesCommunitySearch = /* @__PURE__ */ _export_sfc(_sfc_main$n, [["render", _sfc_render$m], ["__scopeId", "data-v-2fba6a82"], ["__file", "D:/jqm-uni-app/jqm_app/pages/community/search.vue"]]);
  const _sfc_main$m = {
    data() {
      return {
        title: "",
        content: "",
        mediaType: "image",
        images: [],
        video: null,
        topics: [],
        selectedTopics: [],
        topicPickerVisible: false,
        topicKeyword: "",
        location: "",
        publishing: false,
        topicSearchTimer: null
      };
    },
    watch: {
      topicKeyword(value) {
        if (this.topicSearchTimer)
          clearTimeout(this.topicSearchTimer);
        const keyword = String(value || "").trim();
        if (!keyword)
          return;
        this.topicSearchTimer = setTimeout(() => {
          getTopics({ keyword, limit: 30 }).catch(() => {
          });
        }, 500);
      }
    },
    computed: {
      canAddMedia() {
        if (this.mediaType === "video")
          return !this.video;
        return this.images.length < 9;
      },
      filteredTopics() {
        const keyword = (this.topicKeyword || "").trim();
        if (!keyword)
          return this.topics.slice(0, 10);
        return this.topics.filter((item) => item.name.includes(keyword));
      }
    },
    onLoad() {
      this.loadTopics();
    },
    onUnload() {
      if (this.topicSearchTimer)
        clearTimeout(this.topicSearchTimer);
    },
    methods: {
      loadTopics() {
        getTopics({ limit: 50 }).then((list) => {
          this.topics = list || [];
          if (!this.selectedTopics.length && this.topics.length) {
            const preferred = this.topics.find((item) => item.name === "最近时刻") || this.topics[0];
            this.selectedTopics = [preferred];
          }
        }).catch(() => {
        });
      },
      chooseMedia() {
        uni.showActionSheet({
          itemList: ["选择图片", "选择视频"],
          success: (res) => {
            if (res.tapIndex === 0)
              this.chooseImages();
            else
              this.chooseVideo();
          }
        });
      },
      chooseImages() {
        const go = () => {
          uni.chooseImage({
            count: Math.max(1, 9 - this.images.length),
            sizeType: ["compressed"],
            sourceType: ["album", "camera"],
            success: (res) => {
              const paths = res.tempFilePaths || [];
              this.images = this.images.concat(paths.map((path) => ({
                path
              }))).slice(0, 9);
              this.mediaType = "image";
            }
          });
        };
        if (this.video) {
          uni.showModal({
            title: "切换为图片",
            content: "图片和视频只能发布一种，切换后会移除已选视频。",
            success: (res) => {
              if (res.confirm) {
                this.video = null;
                go();
              }
            }
          });
          return;
        }
        go();
      },
      chooseVideo() {
        const go = () => {
          uni.chooseVideo({
            sourceType: ["album", "camera"],
            compressed: true,
            maxDuration: 60,
            success: (res) => {
              this.video = {
                path: res.tempFilePath,
                thumb: res.thumbTempFilePath || ""
              };
              this.mediaType = "video";
            }
          });
        };
        if (this.images.length) {
          uni.showModal({
            title: "切换为视频",
            content: "图片和视频只能发布一种，切换后会移除已选图片。",
            success: (res) => {
              if (res.confirm) {
                this.images = [];
                go();
              }
            }
          });
          return;
        }
        go();
      },
      removeImage(index) {
        this.images.splice(index, 1);
      },
      removeVideo() {
        this.video = null;
      },
      openTopicPicker() {
        this.topicKeyword = "";
        this.topicPickerVisible = true;
        this.loadTopics();
      },
      closeTopicPicker() {
        this.topicPickerVisible = false;
      },
      filterTopics() {
      },
      selectTopic(item) {
        this.toggleTopic(item);
      },
      isSelected(item) {
        return this.selectedTopics.some((topic) => topic.id === item.id);
      },
      toggleTopic(item) {
        if (this.isSelected(item)) {
          this.removeTopic(item);
          return;
        }
        if (this.selectedTopics.length >= 5) {
          uni.showToast({
            title: "最多添加 5 个话题",
            icon: "none"
          });
          return;
        }
        this.selectedTopics.push(item);
      },
      removeTopic(item) {
        this.selectedTopics = this.selectedTopics.filter((topic) => topic.id !== item.id);
      },
      createFromSearch() {
        const name2 = (this.topicKeyword || "").trim().replace(/^#+/, "");
        if (!name2)
          return;
        createTopic({
          name: name2
        }).then((topic) => {
          const exists = this.topics.find((item) => item.id === topic.id);
          if (!exists)
            this.topics.unshift(topic);
          if (!this.isSelected(topic)) {
            if (this.selectedTopics.length >= 5) {
              uni.showToast({
                title: "最多添加 5 个话题",
                icon: "none"
              });
              return;
            }
            this.selectedTopics.push(topic);
          }
          this.topicKeyword = "";
          uni.showToast({
            title: "话题已添加",
            icon: "none"
          });
        }).catch((err) => {
          uni.showToast({
            title: err && err.message || "创建话题失败",
            icon: "none"
          });
        });
      },
      chooseLocation() {
        uni.chooseLocation({
          success: (res) => {
            this.location = res.name || res.address || "";
          },
          fail: () => {
            uni.showToast({
              title: "当前环境无法打开地图，请稍后再试",
              icon: "none"
            });
          }
        });
      },
      validate() {
        if (!this.title.trim())
          return "请填写标题";
        if (!this.content.trim())
          return "请填写正文";
        if (this.mediaType === "video" && !this.video)
          return "请选择视频";
        if (this.mediaType === "image" && !this.images.length)
          return "请至少选择一张图片";
        return "";
      },
      async submit() {
        if (this.publishing)
          return;
        const error = this.validate();
        if (error) {
          uni.showToast({
            title: error,
            icon: "none"
          });
          return;
        }
        this.publishing = true;
        uni.showLoading({
          title: "上传中…",
          mask: true
        });
        try {
          let mediaUrls = [];
          let videoUrl = "";
          let coverUrl = "";
          if (this.mediaType === "video") {
            const videoRes = await uploadCommunityFile({
              filePath: this.video.path,
              type: "video"
            });
            videoUrl = videoRes.url;
            if (this.video.thumb) {
              const coverRes = await uploadCommunityFile({
                filePath: this.video.thumb,
                type: "image"
              });
              coverUrl = coverRes.url;
            } else {
              coverUrl = videoUrl;
            }
          } else {
            for (const item of this.images) {
              const res = await uploadCommunityFile({
                filePath: item.path,
                type: "image"
              });
              mediaUrls.push(res.url);
            }
            coverUrl = mediaUrls[0] || "";
          }
          uni.showLoading({
            title: "发布中…",
            mask: true
          });
          await publishPost({
            title: this.title.trim(),
            content: this.content.trim(),
            mediaType: this.mediaType,
            mediaUrls,
            videoUrl,
            coverUrl,
            topicId: this.selectedTopics.length ? this.selectedTopics[0].id : null,
            topicName: this.selectedTopics.length ? this.selectedTopics[0].name : "",
            topicIds: this.selectedTopics.map((item) => item.id),
            topicNames: this.selectedTopics.map((item) => item.name),
            location: this.location
          });
          uni.hideLoading();
          uni.setStorageSync("community_need_refresh", "1");
          uni.showToast({
            title: "发布成功",
            icon: "success"
          });
          setTimeout(() => {
            uni.navigateBack({
              delta: 1
            });
          }, 700);
        } catch (e) {
          uni.hideLoading();
          uni.showToast({
            title: e && e.message || "发布失败",
            icon: "none"
          });
        } finally {
          this.publishing = false;
        }
      },
      goBack() {
        uni.navigateBack({
          delta: 1
        });
      }
    }
  };
  function _sfc_render$l(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", { class: "status-bar-placeholder" }),
      vue.createElementVNode("view", { class: "nav" }, [
        vue.createElementVNode("view", {
          class: "back",
          "hover-class": "hover-dim",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
        }, [
          vue.createElementVNode("view", { class: "back-arrow" })
        ]),
        vue.createElementVNode("text", { class: "nav-title" }, "发布"),
        vue.createElementVNode("view", { class: "nav-space" })
      ]),
      vue.createElementVNode("scroll-view", {
        class: "scroll",
        "scroll-y": ""
      }, [
        vue.createElementVNode("view", { class: "editor-card" }, [
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "title-input",
              "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => $data.title = $event),
              maxlength: "80",
              placeholder: "添加一个标题吧！",
              "placeholder-class": "title-ph"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $data.title]
          ]),
          vue.createElementVNode("view", { class: "line" }),
          vue.withDirectives(vue.createElementVNode(
            "textarea",
            {
              class: "content-input",
              "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => $data.content = $event),
              maxlength: "5000",
              placeholder: "分享自己的故事吧～",
              "placeholder-class": "content-ph",
              "auto-height": false
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $data.content]
          ]),
          vue.createElementVNode("view", { class: "media-grid" }, [
            $data.mediaType === "image" ? (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              { key: 0 },
              vue.renderList($data.images, (item, index) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  key: item.path,
                  class: "media-item"
                }, [
                  vue.createElementVNode("image", {
                    class: "media-img",
                    src: item.path,
                    mode: "aspectFill"
                  }, null, 8, ["src"]),
                  vue.createElementVNode("view", {
                    class: "remove",
                    onClick: vue.withModifiers(($event) => $options.removeImage(index), ["stop"])
                  }, "×", 8, ["onClick"])
                ]);
              }),
              128
              /* KEYED_FRAGMENT */
            )) : vue.createCommentVNode("v-if", true),
            $data.mediaType === "video" && $data.video ? (vue.openBlock(), vue.createElementBlock("view", {
              key: 1,
              class: "media-item video-item"
            }, [
              vue.createElementVNode("video", {
                class: "media-img",
                src: $data.video.path,
                controls: false,
                "object-fit": "cover"
              }, null, 8, ["src"]),
              vue.createElementVNode("view", { class: "video-tip" }, "视频"),
              vue.createElementVNode("view", {
                class: "remove",
                onClick: _cache[3] || (_cache[3] = vue.withModifiers((...args) => $options.removeVideo && $options.removeVideo(...args), ["stop"]))
              }, "×")
            ])) : vue.createCommentVNode("v-if", true),
            $options.canAddMedia ? (vue.openBlock(), vue.createElementBlock("view", {
              key: 2,
              class: "add-media",
              "hover-class": "hover-dim",
              onClick: _cache[4] || (_cache[4] = (...args) => $options.chooseMedia && $options.chooseMedia(...args))
            }, [
              vue.createElementVNode("view", { class: "camera" }, [
                vue.createElementVNode("view", { class: "camera-top" }),
                vue.createElementVNode("view", { class: "camera-body" })
              ]),
              vue.createElementVNode(
                "text",
                { class: "add-text" },
                vue.toDisplayString($data.mediaType === "video" ? "添加视频" : "添加图片"),
                1
                /* TEXT */
              )
            ])) : vue.createCommentVNode("v-if", true)
          ])
        ]),
        vue.createElementVNode("view", { class: "option-row" }, [
          vue.createElementVNode("view", { class: "selected-topics" }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($data.selectedTopics, (item) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  key: item.id,
                  class: "topic-pill"
                }, [
                  vue.createElementVNode("text", { class: "topic-hash" }, "#"),
                  vue.createElementVNode(
                    "text",
                    { class: "topic-text" },
                    vue.toDisplayString(item.name),
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode("text", {
                    class: "topic-remove",
                    onClick: vue.withModifiers(($event) => $options.removeTopic(item), ["stop"])
                  }, "×", 8, ["onClick"])
                ]);
              }),
              128
              /* KEYED_FRAGMENT */
            )),
            vue.createElementVNode("view", {
              class: "topic-add",
              "hover-class": "hover-dim",
              onClick: _cache[5] || (_cache[5] = (...args) => $options.openTopicPicker && $options.openTopicPicker(...args))
            }, "＋")
          ])
        ]),
        vue.createElementVNode("view", {
          class: "location-row",
          "hover-class": "hover-dim",
          onClick: _cache[6] || (_cache[6] = (...args) => $options.chooseLocation && $options.chooseLocation(...args))
        }, [
          vue.createElementVNode("view", { class: "pin" }, [
            vue.createElementVNode("view", { class: "pin-dot" })
          ]),
          vue.createElementVNode(
            "text",
            { class: "location-text" },
            vue.toDisplayString($data.location || "添加一个位置"),
            1
            /* TEXT */
          ),
          vue.createElementVNode("text", { class: "location-arrow" }, "›")
        ]),
        vue.createElementVNode(
          "view",
          {
            class: vue.normalizeClass(["publish-btn", { disabled: $data.publishing }]),
            "hover-class": "publish-hover",
            onClick: _cache[7] || (_cache[7] = (...args) => $options.submit && $options.submit(...args))
          },
          [
            vue.createElementVNode(
              "text",
              { class: "publish-text" },
              vue.toDisplayString($data.publishing ? "发布中…" : "发布动态"),
              1
              /* TEXT */
            )
          ],
          2
          /* CLASS */
        )
      ]),
      $data.topicPickerVisible ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "modal-mask",
        onClick: _cache[14] || (_cache[14] = (...args) => $options.closeTopicPicker && $options.closeTopicPicker(...args))
      }, [
        vue.createElementVNode("view", {
          class: "topic-modal",
          onClick: _cache[13] || (_cache[13] = vue.withModifiers(() => {
          }, ["stop"]))
        }, [
          vue.createElementVNode("view", { class: "modal-head" }, [
            vue.createElementVNode("text", { class: "modal-title" }, "添加话题"),
            vue.createElementVNode("text", {
              class: "modal-close",
              onClick: _cache[8] || (_cache[8] = (...args) => $options.closeTopicPicker && $options.closeTopicPicker(...args))
            }, "×")
          ]),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "topic-search",
              "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => $data.topicKeyword = $event),
              placeholder: "搜索或创建话题",
              "placeholder-class": "topic-ph",
              onConfirm: _cache[10] || (_cache[10] = (...args) => $options.filterTopics && $options.filterTopics(...args))
            },
            null,
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ), [
            [vue.vModelText, $data.topicKeyword]
          ]),
          vue.createElementVNode("scroll-view", {
            class: "topic-list",
            "scroll-y": ""
          }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($options.filteredTopics, (item) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  key: item.id,
                  class: vue.normalizeClass(["topic-row", { selected: $options.isSelected(item) }]),
                  onClick: ($event) => $options.toggleTopic(item)
                }, [
                  vue.createElementVNode("text", { class: "topic-row-hash" }, "#"),
                  vue.createElementVNode(
                    "text",
                    { class: "topic-row-name" },
                    vue.toDisplayString(item.name),
                    1
                    /* TEXT */
                  ),
                  item.official ? (vue.openBlock(), vue.createElementBlock("text", {
                    key: 0,
                    class: "official"
                  }, "官方")) : vue.createCommentVNode("v-if", true),
                  item.heat > 0 ? (vue.openBlock(), vue.createElementBlock(
                    "text",
                    {
                      key: 1,
                      class: "topic-heat"
                    },
                    "🔥 " + vue.toDisplayString(item.heat),
                    1
                    /* TEXT */
                  )) : vue.createCommentVNode("v-if", true),
                  vue.createElementVNode(
                    "text",
                    { class: "topic-check" },
                    vue.toDisplayString($options.isSelected(item) ? "✓" : ""),
                    1
                    /* TEXT */
                  )
                ], 10, ["onClick"]);
              }),
              128
              /* KEYED_FRAGMENT */
            )),
            !$options.filteredTopics.length ? (vue.openBlock(), vue.createElementBlock("view", {
              key: 0,
              class: "topic-empty"
            }, [
              vue.createElementVNode("text", { class: "topic-empty-text" }, "没有找到话题"),
              $data.topicKeyword.trim() ? (vue.openBlock(), vue.createElementBlock("view", {
                key: 0,
                class: "create-here",
                "hover-class": "hover-dim",
                onClick: _cache[11] || (_cache[11] = (...args) => $options.createFromSearch && $options.createFromSearch(...args))
              }, [
                vue.createElementVNode(
                  "text",
                  { class: "create-here-text" },
                  "创建话题「" + vue.toDisplayString($data.topicKeyword.trim()) + "」",
                  1
                  /* TEXT */
                )
              ])) : vue.createCommentVNode("v-if", true)
            ])) : vue.createCommentVNode("v-if", true)
          ]),
          vue.createElementVNode("view", {
            class: "topic-done",
            "hover-class": "hover-dim",
            onClick: _cache[12] || (_cache[12] = (...args) => $options.closeTopicPicker && $options.closeTopicPicker(...args))
          }, [
            vue.createElementVNode(
              "text",
              { class: "topic-done-text" },
              "完成" + vue.toDisplayString($data.selectedTopics.length ? "（" + $data.selectedTopics.length + "）" : ""),
              1
              /* TEXT */
            )
          ])
        ])
      ])) : vue.createCommentVNode("v-if", true)
    ]);
  }
  const PagesCommunityPublish = /* @__PURE__ */ _export_sfc(_sfc_main$m, [["render", _sfc_render$l], ["__scopeId", "data-v-354f064d"], ["__file", "D:/jqm-uni-app/jqm_app/pages/community/publish.vue"]]);
  const _sfc_main$l = {
    name: "community-danmaku",
    props: {
      list: {
        type: Array,
        default: () => []
      },
      running: {
        type: Boolean,
        default: true
      },
      // 两条弹幕之间的间隔（毫秒）
      interval: {
        type: Number,
        default: 1e3
      }
    },
    data() {
      return {
        flying: [],
        cursor: 0,
        lane: 0,
        timer: null,
        seed: 0
      };
    },
    watch: {
      running(value) {
        if (value)
          this.start();
        else
          this.stop();
      },
      list() {
        if (this.running && this.list.length && !this.timer)
          this.start();
      }
    },
    mounted() {
      if (this.running)
        this.start();
    },
    beforeUnmount() {
      this.stop();
    },
    methods: {
      start() {
        this.stop();
        if (!this.list.length)
          return;
        this.spawn(this.list[0]);
        this.cursor = 1;
        this.timer = setInterval(() => {
          if (!this.list.length)
            return;
          const item = this.list[this.cursor % this.list.length];
          this.cursor += 1;
          this.spawn(item);
        }, this.interval);
      },
      stop() {
        if (this.timer) {
          clearInterval(this.timer);
          this.timer = null;
        }
      },
      spawn(item, mine = false) {
        if (!item || !item.content)
          return;
        this.seed += 1;
        const key = "dm_" + this.seed;
        const lane = this.lane % 5;
        this.lane += 1;
        this.flying.push({
          key,
          content: item.content,
          mine,
          style: {
            top: 22 + lane * 7 + "%",
            animationDuration: (9 + Math.random() * 3).toFixed(1) + "s"
          }
        });
        if (this.flying.length > 30)
          this.flying.shift();
      },
      /** 页面发送弹幕后调用 */
      push(item) {
        this.spawn(item, true);
      },
      remove(key) {
        this.flying = this.flying.filter((item) => item.key !== key);
      }
    }
  };
  function _sfc_render$k(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "danmaku-layer" }, [
      (vue.openBlock(true), vue.createElementBlock(
        vue.Fragment,
        null,
        vue.renderList($data.flying, (item) => {
          return vue.openBlock(), vue.createElementBlock("view", {
            key: item.key,
            class: vue.normalizeClass(["danmaku", { mine: item.mine }]),
            style: vue.normalizeStyle(item.style),
            onAnimationend: ($event) => $options.remove(item.key)
          }, vue.toDisplayString(item.content), 47, ["onAnimationend"]);
        }),
        128
        /* KEYED_FRAGMENT */
      ))
    ]);
  }
  const danmakuLayer = /* @__PURE__ */ _export_sfc(_sfc_main$l, [["render", _sfc_render$k], ["__scopeId", "data-v-2f7963f2"], ["__file", "D:/jqm-uni-app/jqm_app/pages/community/components/danmaku-layer.vue"]]);
  const _sfc_main$k = {
    name: "community-comment-item",
    props: {
      comment: {
        type: Object,
        default: () => ({})
      }
    },
    methods: {
      onLike() {
        this.$emit("like", this.comment);
      },
      previewImage() {
        if (!this.comment.image)
          return;
        uni.previewImage({
          urls: [this.comment.image],
          current: this.comment.image
        });
      }
    }
  };
  function _sfc_render$j(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "comment-item" }, [
      vue.createElementVNode("image", {
        class: "comment-avatar",
        src: $props.comment.user.avatar,
        mode: "aspectFill"
      }, null, 8, ["src"]),
      vue.createElementVNode("view", { class: "comment-main" }, [
        vue.createElementVNode(
          "text",
          { class: "comment-name" },
          vue.toDisplayString($props.comment.user.name),
          1
          /* TEXT */
        ),
        vue.createElementVNode(
          "text",
          { class: "comment-text" },
          vue.toDisplayString($props.comment.content),
          1
          /* TEXT */
        ),
        $props.comment.image ? (vue.openBlock(), vue.createElementBlock("image", {
          key: 0,
          class: "comment-image",
          src: $props.comment.image,
          mode: "aspectFill",
          onClick: _cache[0] || (_cache[0] = vue.withModifiers((...args) => $options.previewImage && $options.previewImage(...args), ["stop"]))
        }, null, 8, ["src"])) : vue.createCommentVNode("v-if", true),
        vue.createElementVNode("view", { class: "comment-meta" }, [
          vue.createElementVNode(
            "text",
            { class: "meta-text" },
            vue.toDisplayString($props.comment.time),
            1
            /* TEXT */
          ),
          vue.createElementVNode("text", { class: "meta-split" }, "|"),
          vue.createElementVNode(
            "text",
            { class: "meta-text" },
            vue.toDisplayString($props.comment.location),
            1
            /* TEXT */
          )
        ])
      ]),
      vue.createElementVNode("view", {
        class: "comment-like",
        onClick: _cache[1] || (_cache[1] = vue.withModifiers((...args) => $options.onLike && $options.onLike(...args), ["stop"]))
      }, [
        vue.createElementVNode(
          "text",
          {
            class: vue.normalizeClass(["like-icon", { liked: $props.comment.liked }])
          },
          vue.toDisplayString($props.comment.liked ? "♥" : "♡"),
          3
          /* TEXT, CLASS */
        ),
        vue.createElementVNode(
          "text",
          { class: "like-count" },
          vue.toDisplayString($props.comment.likes),
          1
          /* TEXT */
        )
      ])
    ]);
  }
  const commentItem = /* @__PURE__ */ _export_sfc(_sfc_main$k, [["render", _sfc_render$j], ["__scopeId", "data-v-c1c085ce"], ["__file", "D:/jqm-uni-app/jqm_app/pages/community/components/comment-item.vue"]]);
  const _sfc_main$j = {
    name: "community-comment-sheet",
    components: {
      commentItem
    },
    props: {
      postId: {
        type: String,
        default: ""
      }
    },
    emits: ["close", "count-change", "comment-added"],
    data() {
      return {
        comments: [],
        loading: true,
        sending: false,
        inputText: "",
        scrollTarget: "",
        keyboardHeight: 0,
        keyboardHandler: null
      };
    },
    computed: {
      title() {
        return this.comments.length ? this.comments.length + "条评论" : "评论";
      }
    },
    mounted() {
      this.load();
      if (typeof uni.onKeyboardHeightChange === "function") {
        this.keyboardHandler = (res) => {
          this.keyboardHeight = res && res.height ? res.height : 0;
        };
        uni.onKeyboardHeightChange(this.keyboardHandler);
      }
    },
    beforeUnmount() {
      if (this.keyboardHandler && typeof uni.offKeyboardHeightChange === "function") {
        uni.offKeyboardHeightChange(this.keyboardHandler);
      }
    },
    methods: {
      load() {
        this.loading = true;
        getComments({
          postId: this.postId
        }).then((res) => {
          this.comments = res && res.list || [];
          this.$emit("count-change", this.comments.length);
        }).catch(() => {
          uni.showToast({
            title: "评论加载失败",
            icon: "none"
          });
        }).then(() => {
          this.loading = false;
        });
      },
      onLike(comment) {
        const liked = !comment.liked;
        comment.liked = liked;
        comment.likes += liked ? 1 : -1;
        likeComment({
          postId: this.postId,
          commentId: comment.id,
          liked
        }).catch(() => {
          comment.liked = !liked;
          comment.likes += liked ? -1 : 1;
        });
      },
      submit() {
        const content = this.inputText.trim();
        if (!content || this.sending)
          return;
        this.sending = true;
        addComment({
          postId: this.postId,
          content
        }).then((res) => {
          if (res && res.comment) {
            this.comments.unshift(res.comment);
            this.inputText = "";
            this.$emit("comment-added", res.comment);
            this.$emit("count-change", this.comments.length);
            this.scrollTarget = "";
            this.$nextTick(() => {
              this.scrollTarget = "comment-top";
            });
            uni.showToast({
              title: "评论成功",
              icon: "none"
            });
          }
        }).catch((err) => {
          uni.showToast({
            title: err && err.message || "评论失败，请重试",
            icon: "none"
          });
        }).then(() => {
          this.sending = false;
        });
      },
      close() {
        if (typeof uni.hideKeyboard === "function")
          uni.hideKeyboard();
        this.$emit("close");
      }
    }
  };
  function _sfc_render$i(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_comment_item = vue.resolveComponent("comment-item");
    return vue.openBlock(), vue.createElementBlock("view", {
      class: "sheet-mask",
      onClick: _cache[5] || (_cache[5] = (...args) => $options.close && $options.close(...args))
    }, [
      vue.createElementVNode(
        "view",
        {
          class: "sheet",
          style: vue.normalizeStyle({ bottom: $data.keyboardHeight + "px" }),
          onClick: _cache[4] || (_cache[4] = vue.withModifiers(() => {
          }, ["stop"]))
        },
        [
          vue.createElementVNode("view", { class: "sheet-head" }, [
            vue.createElementVNode(
              "text",
              { class: "sheet-title" },
              vue.toDisplayString($options.title),
              1
              /* TEXT */
            ),
            vue.createElementVNode("view", {
              class: "sheet-close",
              "hover-class": "sheet-close-hover",
              onClick: _cache[0] || (_cache[0] = (...args) => $options.close && $options.close(...args))
            }, [
              vue.createElementVNode("text", { class: "close-icon" }, "×")
            ])
          ]),
          vue.createElementVNode("view", { class: "sheet-body" }, [
            vue.createElementVNode("scroll-view", {
              class: "sheet-scroll",
              "scroll-y": "",
              "scroll-into-view": $data.scrollTarget
            }, [
              vue.createElementVNode("view", { id: "comment-top" }),
              $data.loading ? (vue.openBlock(), vue.createElementBlock("view", {
                key: 0,
                class: "sheet-state"
              }, [
                vue.createElementVNode("text", { class: "state-text" }, "评论加载中…")
              ])) : !$data.comments.length ? (vue.openBlock(), vue.createElementBlock("view", {
                key: 1,
                class: "sheet-state"
              }, [
                vue.createElementVNode("text", { class: "state-text" }, "还没有评论，来说两句")
              ])) : (vue.openBlock(true), vue.createElementBlock(
                vue.Fragment,
                { key: 2 },
                vue.renderList($data.comments, (item) => {
                  return vue.openBlock(), vue.createBlock(_component_comment_item, {
                    key: item.id,
                    comment: item,
                    onLike: $options.onLike
                  }, null, 8, ["comment", "onLike"]);
                }),
                128
                /* KEYED_FRAGMENT */
              )),
              vue.createElementVNode("view", { class: "sheet-bottom-space" })
            ], 8, ["scroll-into-view"])
          ]),
          vue.createElementVNode("view", { class: "sheet-input-bar" }, [
            vue.createElementVNode("view", { class: "sheet-input-wrap" }, [
              vue.withDirectives(vue.createElementVNode(
                "input",
                {
                  class: "sheet-input",
                  "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => $data.inputText = $event),
                  placeholder: "说点什么...",
                  "placeholder-class": "sheet-ph",
                  "confirm-type": "send",
                  maxlength: 200,
                  "cursor-spacing": 24,
                  "adjust-position": true,
                  onConfirm: _cache[2] || (_cache[2] = (...args) => $options.submit && $options.submit(...args))
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ), [
                [vue.vModelText, $data.inputText]
              ])
            ]),
            $data.inputText.trim() ? (vue.openBlock(), vue.createElementBlock(
              "view",
              {
                key: 0,
                class: vue.normalizeClass(["sheet-send", { on: $data.inputText.trim() && !$data.sending }]),
                "hover-class": "sheet-send-hover",
                onClick: _cache[3] || (_cache[3] = (...args) => $options.submit && $options.submit(...args))
              },
              [
                vue.createElementVNode("text", { class: "sheet-send-text" }, "发送")
              ],
              2
              /* CLASS */
            )) : vue.createCommentVNode("v-if", true)
          ])
        ],
        4
        /* STYLE */
      )
    ]);
  }
  const commentSheet = /* @__PURE__ */ _export_sfc(_sfc_main$j, [["render", _sfc_render$i], ["__scopeId", "data-v-d81af95e"], ["__file", "D:/jqm-uni-app/jqm_app/pages/community/components/comment-sheet.vue"]]);
  const _imports_0$5 = "/static/community/frame_8.png";
  const _sfc_main$i = {
    components: {
      danmakuLayer,
      commentSheet
    },
    data() {
      return {
        postId: "",
        post: null,
        danmakuList: [],
        danmakuText: "",
        loading: true,
        playing: false,
        commentVisible: false
      };
    },
    computed: {
      likesText() {
        return this.post ? formatCount(this.post.stats.likes) : "0";
      },
      collectsText() {
        return this.post ? formatCount(this.post.stats.collects) : "0";
      },
      commentsText() {
        return this.post ? formatCount(this.post.stats.comments) : "0";
      },
      collectIcon() {
        return this.post && this.post.collected ? "/static/community/vector_4.png" : "/static/community/vector_2.png";
      },
      followText() {
        if (!this.post)
          return "";
        return this.post.author.following ? "你关注的" : "关注";
      },
      danmakuRunning() {
        return !this.commentVisible;
      }
    },
    onLoad(options = {}) {
      this.postId = String(options.id || "");
      if (!this.postId) {
        this.loading = false;
        uni.showToast({
          title: "缺少作品 ID",
          icon: "none"
        });
        return;
      }
      this.loadPost();
    },
    methods: {
      loadPost() {
        this.loading = true;
        getPostDetail({
          id: this.postId
        }).then((res) => {
          this.post = res;
          this.loadDanmaku();
        }).catch((err) => {
          uni.showToast({
            title: err && err.message || "加载失败",
            icon: "none"
          });
        }).then(() => {
          this.loading = false;
        });
      },
      loadDanmaku() {
        getDanmaku({
          postId: this.postId
        }).then((list) => {
          this.danmakuList = list || [];
        }).catch(() => {
        });
      },
      toggleLike() {
        if (!this.post)
          return;
        const liked = !this.post.liked;
        this.post.liked = liked;
        this.post.stats.likes += liked ? 1 : -1;
        likePost({
          id: this.postId,
          liked
        }).then((res) => {
          if (res) {
            this.post.liked = res.liked;
            this.post.stats = res.stats;
          }
        }).catch(() => {
          this.post.liked = !liked;
          this.post.stats.likes += liked ? -1 : 1;
        });
      },
      toggleCollect() {
        if (!this.post)
          return;
        const collected = !this.post.collected;
        this.post.collected = collected;
        this.post.stats.collects += collected ? 1 : -1;
        collectPost({
          id: this.postId,
          collected
        }).then((res) => {
          if (res) {
            this.post.collected = res.collected;
            this.post.stats = res.stats;
          }
          uni.showToast({
            title: collected ? "已收藏" : "已取消收藏",
            icon: "none"
          });
        }).catch(() => {
          this.post.collected = !collected;
          this.post.stats.collects += collected ? -1 : 1;
        });
      },
      toggleFollow() {
        if (!this.post)
          return;
        const following = !this.post.author.following;
        this.post.author.following = following;
        followUser({
          targetId: this.post.author.id,
          following
        }).catch(() => {
          this.post.author.following = !following;
        });
      },
      onSendDanmaku() {
        const content = this.danmakuText.trim();
        if (!content)
          return;
        this.danmakuText = "";
        sendDanmaku({
          postId: this.postId,
          content
        }).then((item) => {
          if (!item)
            return;
          this.danmakuList.unshift(item);
          if (this.$refs.danmaku)
            this.$refs.danmaku.push(item);
        }).catch((err) => {
          uni.showToast({
            title: err && err.message || "弹幕发送失败",
            icon: "none"
          });
        });
      },
      onVideoTap() {
        if (!this.post || !this.post.videoUrl)
          return;
        this.togglePlay();
      },
      togglePlay() {
        if (!this.post)
          return;
        if (!this.post.videoUrl) {
          uni.showToast({
            title: "示例视频暂未接入，当前为封面预览",
            icon: "none"
          });
          return;
        }
        const ctx = uni.createVideoContext("community-video", this);
        if (this.playing)
          ctx.pause();
        else
          ctx.play();
      },
      onVideoPlay() {
        this.playing = true;
      },
      onVideoPause() {
        this.playing = false;
      },
      onVideoError() {
        this.playing = false;
        uni.showToast({
          title: "视频加载失败",
          icon: "none"
        });
      },
      openComments() {
        this.commentVisible = true;
      },
      closeComments() {
        this.commentVisible = false;
      },
      onCommentAdded() {
        if (this.post)
          this.post.stats.comments += 1;
      },
      share() {
        uni.setClipboardData({
          data: "roro://community/post/" + this.postId,
          success: () => {
            uni.showToast({
              title: "链接已复制",
              icon: "none"
            });
          }
        });
      },
      goBack() {
        const pages = getCurrentPages();
        if (pages && pages.length > 1) {
          uni.navigateBack({
            delta: 1
          });
          return;
        }
        uni.reLaunch({
          url: "/pages/community/community"
        });
      }
    }
  };
  function _sfc_render$h(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_danmaku_layer = vue.resolveComponent("danmaku-layer");
    const _component_comment_sheet = vue.resolveComponent("comment-sheet");
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      $data.post ? (vue.openBlock(), vue.createElementBlock(
        vue.Fragment,
        { key: 0 },
        [
          vue.createElementVNode("view", {
            class: "video-wrap",
            onClick: _cache[9] || (_cache[9] = (...args) => $options.onVideoTap && $options.onVideoTap(...args))
          }, [
            $data.post.videoUrl ? (vue.openBlock(), vue.createElementBlock("video", {
              key: 0,
              id: "community-video",
              class: "video-el",
              src: $data.post.videoUrl,
              poster: $data.post.cover,
              controls: false,
              "show-center-play-btn": false,
              autoplay: false,
              loop: true,
              "object-fit": "cover",
              onPlay: _cache[0] || (_cache[0] = (...args) => $options.onVideoPlay && $options.onVideoPlay(...args)),
              onPause: _cache[1] || (_cache[1] = (...args) => $options.onVideoPause && $options.onVideoPause(...args)),
              onError: _cache[2] || (_cache[2] = (...args) => $options.onVideoError && $options.onVideoError(...args))
            }, null, 40, ["src", "poster"])) : (vue.openBlock(), vue.createElementBlock("image", {
              key: 1,
              class: "video-cover",
              src: $data.post.cover,
              mode: "aspectFill"
            }, null, 8, ["src"])),
            vue.createElementVNode("view", { class: "mask-top" }),
            vue.createElementVNode("view", { class: "mask-bottom" }),
            vue.createVNode(_component_danmaku_layer, {
              ref: "danmaku",
              list: $data.danmakuList,
              running: $options.danmakuRunning
            }, null, 8, ["list", "running"]),
            vue.createElementVNode("view", {
              class: "top-bar",
              onClick: _cache[7] || (_cache[7] = vue.withModifiers(() => {
              }, ["stop"]))
            }, [
              vue.createElementVNode("view", {
                class: "back",
                "hover-class": "hover-dim",
                onClick: _cache[3] || (_cache[3] = (...args) => $options.goBack && $options.goBack(...args))
              }, [
                vue.createElementVNode("view", { class: "back-arrow" })
              ]),
              vue.createElementVNode("view", { class: "author-block" }, [
                vue.createElementVNode(
                  "text",
                  { class: "author-name" },
                  vue.toDisplayString($data.post.author.name),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode("view", {
                  class: "follow-row",
                  "hover-class": "hover-dim",
                  onClick: _cache[4] || (_cache[4] = (...args) => $options.toggleFollow && $options.toggleFollow(...args))
                }, [
                  vue.createElementVNode(
                    "text",
                    { class: "follow-text" },
                    vue.toDisplayString($options.followText),
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode("text", { class: "chevron" }, "›")
                ])
              ]),
              vue.createElementVNode("view", { class: "top-actions" }, [
                vue.createElementVNode("view", {
                  class: "top-action",
                  "hover-class": "hover-dim",
                  onClick: _cache[5] || (_cache[5] = (...args) => $options.toggleLike && $options.toggleLike(...args))
                }, [
                  vue.createElementVNode(
                    "text",
                    {
                      class: vue.normalizeClass(["top-heart", { liked: $data.post.liked }])
                    },
                    vue.toDisplayString($data.post.liked ? "♥" : "♡"),
                    3
                    /* TEXT, CLASS */
                  ),
                  vue.createElementVNode(
                    "text",
                    { class: "top-count" },
                    vue.toDisplayString($options.likesText),
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode("view", {
                  class: "top-action",
                  "hover-class": "hover-dim",
                  onClick: _cache[6] || (_cache[6] = (...args) => $options.share && $options.share(...args))
                }, [
                  vue.createElementVNode("view", { class: "share-icon" })
                ])
              ])
            ]),
            vue.createElementVNode(
              "text",
              { class: "ai-mark" },
              vue.toDisplayString($data.post.watermark),
              1
              /* TEXT */
            ),
            !$data.playing ? (vue.openBlock(), vue.createElementBlock("view", {
              key: 2,
              class: "play-btn",
              "hover-class": "hover-dim",
              onClick: _cache[8] || (_cache[8] = vue.withModifiers((...args) => $options.togglePlay && $options.togglePlay(...args), ["stop"]))
            }, [
              vue.createElementVNode("view", { class: "play-triangle" })
            ])) : vue.createCommentVNode("v-if", true)
          ]),
          vue.createElementVNode("view", { class: "bottom-bar" }, [
            vue.createElementVNode("view", { class: "danmaku-input" }, [
              vue.withDirectives(vue.createElementVNode(
                "input",
                {
                  class: "dm-field",
                  "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => $data.danmakuText = $event),
                  placeholder: "说点什么...",
                  "placeholder-class": "dm-ph",
                  "confirm-type": "send",
                  maxlength: 50,
                  "cursor-spacing": 20,
                  onConfirm: _cache[11] || (_cache[11] = (...args) => $options.onSendDanmaku && $options.onSendDanmaku(...args))
                },
                null,
                544
                /* NEED_HYDRATION, NEED_PATCH */
              ), [
                [vue.vModelText, $data.danmakuText]
              ]),
              $data.danmakuText.trim() ? (vue.openBlock(), vue.createElementBlock("view", {
                key: 0,
                class: "dm-send",
                "hover-class": "hover-dim",
                onClick: _cache[12] || (_cache[12] = (...args) => $options.onSendDanmaku && $options.onSendDanmaku(...args))
              }, [
                vue.createElementVNode("text", { class: "dm-send-text" }, "发送")
              ])) : vue.createCommentVNode("v-if", true)
            ]),
            vue.createElementVNode("view", { class: "metrics" }, [
              vue.createElementVNode("view", {
                class: "metric",
                "hover-class": "hover-dim",
                onClick: _cache[13] || (_cache[13] = (...args) => $options.toggleCollect && $options.toggleCollect(...args))
              }, [
                vue.createElementVNode("image", {
                  class: "metric-icon",
                  src: $options.collectIcon,
                  mode: "aspectFit"
                }, null, 8, ["src"]),
                vue.createElementVNode(
                  "text",
                  { class: "metric-count" },
                  vue.toDisplayString($options.collectsText),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode("view", {
                class: "metric",
                "hover-class": "hover-dim",
                onClick: _cache[14] || (_cache[14] = (...args) => $options.toggleLike && $options.toggleLike(...args))
              }, [
                vue.createElementVNode(
                  "text",
                  {
                    class: vue.normalizeClass(["metric-heart", { liked: $data.post.liked }])
                  },
                  vue.toDisplayString($data.post.liked ? "♥" : "♡"),
                  3
                  /* TEXT, CLASS */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "metric-count" },
                  vue.toDisplayString($options.likesText),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode("view", {
                class: "metric",
                "hover-class": "hover-dim",
                onClick: _cache[15] || (_cache[15] = (...args) => $options.openComments && $options.openComments(...args))
              }, [
                vue.createElementVNode("image", {
                  class: "metric-icon",
                  src: _imports_0$5,
                  mode: "aspectFit"
                }),
                vue.createElementVNode(
                  "text",
                  { class: "metric-count" },
                  vue.toDisplayString($options.commentsText),
                  1
                  /* TEXT */
                )
              ])
            ])
          ])
        ],
        64
        /* STABLE_FRAGMENT */
      )) : (vue.openBlock(), vue.createElementBlock("view", {
        key: 1,
        class: "loading-mask"
      }, [
        vue.createElementVNode(
          "text",
          { class: "loading-text" },
          vue.toDisplayString($data.loading ? "加载中…" : "内容不存在"),
          1
          /* TEXT */
        )
      ])),
      $data.commentVisible ? (vue.openBlock(), vue.createBlock(_component_comment_sheet, {
        key: 2,
        "post-id": $data.postId,
        onClose: $options.closeComments,
        onCommentAdded: $options.onCommentAdded
      }, null, 8, ["post-id", "onClose", "onCommentAdded"])) : vue.createCommentVNode("v-if", true)
    ]);
  }
  const PagesCommunityVideoDetail = /* @__PURE__ */ _export_sfc(_sfc_main$i, [["render", _sfc_render$h], ["__scopeId", "data-v-ab964f75"], ["__file", "D:/jqm-uni-app/jqm_app/pages/community/video-detail.vue"]]);
  let manager = null;
  let session = null;
  let recording = false;
  function getManager() {
    if (manager)
      return manager;
    if (typeof uni.getRecorderManager !== "function")
      return null;
    try {
      manager = uni.getRecorderManager();
      manager.onStop((res) => {
        recording = false;
        const current = session;
        session = null;
        if (current && current.onStop)
          current.onStop(res || {});
      });
      manager.onError((err) => {
        recording = false;
        const current = session;
        session = null;
        if (current && current.onError)
          current.onError(err);
      });
    } catch (e) {
      manager = null;
    }
    return manager;
  }
  function startRecord(handlers2 = {}) {
    if (recording)
      return true;
    session = handlers2;
    const recorder = getManager();
    if (!recorder) {
      if (handlers2.onStart)
        handlers2.onStart();
      return false;
    }
    try {
      recorder.start({
        duration: 6e4,
        sampleRate: 16e3,
        numberOfChannels: 1,
        encodeBitRate: 48e3,
        format: "mp3"
      });
      recording = true;
      if (handlers2.onStart)
        handlers2.onStart();
      return true;
    } catch (e) {
      session = null;
      recording = false;
      if (handlers2.onError)
        handlers2.onError(e);
      return false;
    }
  }
  function stopRecord() {
    return new Promise((resolve) => {
      if (!recording) {
        resolve(null);
        return;
      }
      const recorder = getManager();
      if (!recorder) {
        recording = false;
        const current = session;
        session = null;
        if (current && current.onStop)
          current.onStop({});
        resolve(null);
        return;
      }
      const previous = session;
      let settled = false;
      let guard = null;
      const finish = (path) => {
        if (settled)
          return;
        settled = true;
        if (guard)
          clearTimeout(guard);
        resolve(path || null);
      };
      guard = setTimeout(() => finish(null), 2500);
      session = {
        onStart: previous && previous.onStart,
        onError: (err) => {
          if (previous && previous.onError)
            previous.onError(err);
          finish(null);
        },
        onStop: (res) => {
          if (previous && previous.onStop)
            previous.onStop(res || {});
          finish(res && res.tempFilePath ? res.tempFilePath : null);
        }
      };
      try {
        recorder.stop();
      } catch (e) {
        recording = false;
        session = null;
        if (previous && previous.onError)
          previous.onError(e);
        finish(null);
      }
    });
  }
  function cancelRecord() {
    if (!recording)
      return;
    session = null;
    recording = false;
    const recorder = getManager();
    if (recorder) {
      try {
        recorder.stop();
      } catch (e) {
      }
    }
  }
  const _sfc_main$h = {
    components: {
      commentItem
    },
    data() {
      return {
        postId: "",
        post: null,
        loading: true,
        comments: [],
        commentsLoading: true,
        inputMode: "voice",
        inputText: "",
        inputFocused: false,
        recording: false,
        recordStartAt: 0,
        recordSeconds: 0,
        recordTimer: null
      };
    },
    computed: {
      likesText() {
        return this.post ? formatCount(this.post.stats.likes) : "0";
      },
      collectsText() {
        return this.post ? formatCount(this.post.stats.collects) : "0";
      },
      commentsTitle() {
        return this.comments.length ? this.comments.length + "条评论" : "评论";
      },
      extraMedia() {
        if (!this.post || !this.post.media || this.post.media.length < 2)
          return [];
        return this.post.media.slice(1);
      },
      collectIcon() {
        return this.post && this.post.collected ? "/static/community/vector_4.png" : "/static/community/star-outline-dark.png";
      }
    },
    onLoad(options = {}) {
      this.postId = String(options.id || "");
      if (!this.postId) {
        uni.showToast({
          title: "缺少作品 ID",
          icon: "none"
        });
        return;
      }
      this.loadPost();
      this.loadComments();
    },
    onUnload() {
      this.clearRecordTimer();
      cancelRecord();
    },
    methods: {
      loadPost() {
        this.loading = true;
        getPostDetail({
          id: this.postId
        }).then((res) => {
          this.post = res;
        }).catch((err) => {
          uni.showToast({
            title: err && err.message || "加载失败",
            icon: "none"
          });
        }).then(() => {
          this.loading = false;
        });
      },
      loadComments() {
        this.commentsLoading = true;
        getComments({
          postId: this.postId
        }).then((res) => {
          this.comments = res && res.list || [];
        }).catch(() => {
          uni.showToast({
            title: "评论加载失败",
            icon: "none"
          });
        }).then(() => {
          this.commentsLoading = false;
        });
      },
      toggleLike() {
        if (!this.post)
          return;
        const liked = !this.post.liked;
        this.post.liked = liked;
        this.post.stats.likes += liked ? 1 : -1;
        likePost({
          id: this.postId,
          liked
        }).then((res) => {
          if (res) {
            this.post.liked = res.liked;
            this.post.stats = res.stats;
          }
        }).catch(() => {
          this.post.liked = !liked;
          this.post.stats.likes += liked ? -1 : 1;
        });
      },
      toggleCollect() {
        if (!this.post)
          return;
        const collected = !this.post.collected;
        this.post.collected = collected;
        this.post.stats.collects += collected ? 1 : -1;
        collectPost({
          id: this.postId,
          collected
        }).then((res) => {
          if (res) {
            this.post.collected = res.collected;
            this.post.stats = res.stats;
          }
          uni.showToast({
            title: collected ? "已收藏" : "已取消收藏",
            icon: "none"
          });
        }).catch(() => {
          this.post.collected = !collected;
          this.post.stats.collects += collected ? -1 : 1;
        });
      },
      toggleFollow() {
        if (!this.post)
          return;
        const following = !this.post.author.following;
        this.post.author.following = following;
        followUser({
          targetId: this.post.author.id,
          following
        }).catch(() => {
          this.post.author.following = !following;
        });
      },
      onCommentLike(comment) {
        const liked = !comment.liked;
        comment.liked = liked;
        comment.likes += liked ? 1 : -1;
        likeComment({
          postId: this.postId,
          commentId: comment.id,
          liked
        }).catch(() => {
          comment.liked = !liked;
          comment.likes += liked ? -1 : 1;
        });
      },
      toggleInputMode() {
        if (this.inputMode === "voice") {
          this.inputMode = "text";
          this.$nextTick(() => {
            this.inputFocused = true;
          });
          return;
        }
        this.inputFocused = false;
        this.inputMode = "voice";
        if (typeof uni.hideKeyboard === "function")
          uni.hideKeyboard();
      },
      onVoiceStart() {
        if (this.inputMode !== "voice")
          return;
        this.recording = true;
        this.recordStartAt = Date.now();
        this.startRecordTimer();
        startRecord({
          onError: () => {
          }
        });
      },
      async onVoiceEnd() {
        if (!this.recording)
          return;
        const elapsed = Date.now() - this.recordStartAt;
        const duration = Math.max(1, Math.round(elapsed / 1e3));
        this.finishRecord();
        const filePath = await stopRecord();
        if (elapsed < 400) {
          uni.showToast({
            title: "按住说话，松开转文字",
            icon: "none"
          });
          return;
        }
        if (!filePath) {
          uni.showToast({
            title: "录音失败，请检查麦克风权限或改用文字输入",
            icon: "none"
          });
          return;
        }
        this.transcribe(duration, filePath);
      },
      onVoiceCancel() {
        if (!this.recording)
          return;
        this.finishRecord();
        cancelRecord();
      },
      startRecordTimer() {
        this.clearRecordTimer();
        this.recordSeconds = 0;
        this.recordTimer = setInterval(() => {
          if (!this.recording)
            return;
          this.recordSeconds += 1;
        }, 1e3);
      },
      clearRecordTimer() {
        if (this.recordTimer) {
          clearInterval(this.recordTimer);
          this.recordTimer = null;
        }
      },
      finishRecord() {
        this.recording = false;
        this.clearRecordTimer();
      },
      transcribe(duration, filePath) {
        uni.showLoading({
          title: "识别中",
          mask: true
        });
        recognizeVoice({
          postId: this.postId,
          duration,
          filePath
        }).then((res) => {
          uni.hideLoading();
          if (!res || !res.text)
            return;
          this.inputMode = "text";
          this.inputText = res.text;
          this.$nextTick(() => {
            this.inputFocused = true;
          });
        }).catch((err) => {
          uni.hideLoading();
          uni.showToast({
            title: err && err.message || "语音识别失败，请重试",
            icon: "none"
          });
        });
      },
      submitComment() {
        const content = this.inputText.trim();
        if (!content)
          return;
        if (typeof uni.hideKeyboard === "function")
          uni.hideKeyboard();
        addComment({
          postId: this.postId,
          content
        }).then((res) => {
          if (!res || !res.comment)
            return;
          this.comments.unshift(res.comment);
          this.inputText = "";
          this.inputFocused = false;
          this.inputMode = "voice";
          uni.showToast({
            title: "评论成功",
            icon: "none"
          });
          uni.pageScrollTo({
            scrollTop: 999999,
            duration: 200
          });
        }).catch((err) => {
          uni.showToast({
            title: err && err.message || "评论失败，请重试",
            icon: "none"
          });
        });
      },
      onAdd() {
        uni.showActionSheet({
          itemList: ["拍照", "从相册选择"],
          success: () => {
            uni.showToast({
              title: "图片评论接口待接入",
              icon: "none"
            });
          }
        });
      },
      previewCover() {
        if (!this.post || !this.post.cover)
          return;
        const urls = this.post.media && this.post.media.length ? this.post.media : [this.post.cover];
        uni.previewImage({
          urls,
          current: this.post.cover
        });
      },
      previewMedia(index) {
        if (!this.post || !this.post.media)
          return;
        uni.previewImage({
          urls: this.post.media,
          current: this.post.media[index] || this.post.media[0]
        });
      },
      onAuthorTap() {
        uni.showToast({
          title: "作者主页开发中",
          icon: "none"
        });
      },
      share() {
        uni.setClipboardData({
          data: "roro://community/post/" + this.postId,
          success: () => {
            uni.showToast({
              title: "链接已复制",
              icon: "none"
            });
          }
        });
      },
      goBack() {
        const pages = getCurrentPages();
        if (pages && pages.length > 1) {
          uni.navigateBack({
            delta: 1
          });
          return;
        }
        uni.reLaunch({
          url: "/pages/community/community"
        });
      }
    }
  };
  function _sfc_render$g(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_comment_item = vue.resolveComponent("comment-item");
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", { class: "nav" }, [
        vue.createElementVNode("view", { class: "nav-inner" }, [
          vue.createElementVNode("view", {
            class: "back",
            "hover-class": "hover-dim",
            onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
          }, [
            vue.createElementVNode("view", { class: "back-arrow" })
          ]),
          $data.post ? (vue.openBlock(), vue.createElementBlock(
            vue.Fragment,
            { key: 0 },
            [
              vue.createElementVNode("view", {
                class: "author",
                "hover-class": "hover-dim",
                onClick: _cache[2] || (_cache[2] = (...args) => $options.onAuthorTap && $options.onAuthorTap(...args))
              }, [
                vue.createElementVNode("image", {
                  class: "author-avatar",
                  src: $data.post.author.avatar,
                  mode: "aspectFill"
                }, null, 8, ["src"]),
                vue.createElementVNode(
                  "text",
                  { class: "author-name" },
                  vue.toDisplayString($data.post.author.name),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "view",
                  {
                    class: vue.normalizeClass(["follow-btn", { followed: $data.post.author.following }]),
                    "hover-class": "hover-dim",
                    onClick: _cache[1] || (_cache[1] = vue.withModifiers((...args) => $options.toggleFollow && $options.toggleFollow(...args), ["stop"]))
                  },
                  [
                    vue.createElementVNode(
                      "text",
                      { class: "follow-btn-text" },
                      vue.toDisplayString($data.post.author.following ? "已关注" : "关注"),
                      1
                      /* TEXT */
                    )
                  ],
                  2
                  /* CLASS */
                )
              ]),
              vue.createElementVNode("view", { class: "nav-actions" }, [
                vue.createElementVNode("view", {
                  class: "nav-action",
                  "hover-class": "hover-dim",
                  onClick: _cache[3] || (_cache[3] = (...args) => $options.toggleCollect && $options.toggleCollect(...args))
                }, [
                  vue.createElementVNode("image", {
                    class: "nav-icon",
                    src: $options.collectIcon,
                    mode: "aspectFit"
                  }, null, 8, ["src"]),
                  vue.createElementVNode(
                    "text",
                    { class: "nav-count" },
                    vue.toDisplayString($options.collectsText),
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode("view", {
                  class: "nav-action",
                  "hover-class": "hover-dim",
                  onClick: _cache[4] || (_cache[4] = (...args) => $options.toggleLike && $options.toggleLike(...args))
                }, [
                  vue.createElementVNode(
                    "text",
                    {
                      class: vue.normalizeClass(["nav-heart", { liked: $data.post.liked }])
                    },
                    vue.toDisplayString($data.post.liked ? "♥" : "♡"),
                    3
                    /* TEXT, CLASS */
                  ),
                  vue.createElementVNode(
                    "text",
                    { class: "nav-count" },
                    vue.toDisplayString($options.likesText),
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode("view", {
                  class: "nav-action",
                  "hover-class": "hover-dim",
                  onClick: _cache[5] || (_cache[5] = (...args) => $options.share && $options.share(...args))
                }, [
                  vue.createElementVNode("view", { class: "share-icon" }),
                  vue.createElementVNode("text", { class: "nav-count" })
                ])
              ])
            ],
            64
            /* STABLE_FRAGMENT */
          )) : vue.createCommentVNode("v-if", true)
        ])
      ]),
      $data.post ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "content"
      }, [
        vue.createElementVNode("view", { class: "cover-wrap" }, [
          vue.createElementVNode("image", {
            class: "cover",
            src: $data.post.cover,
            mode: "aspectFill",
            onClick: _cache[6] || (_cache[6] = (...args) => $options.previewCover && $options.previewCover(...args))
          }, null, 8, ["src"]),
          $data.post.location ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 0,
            class: "location"
          }, [
            vue.createElementVNode("view", { class: "pin" }),
            vue.createElementVNode(
              "text",
              { class: "location-text" },
              vue.toDisplayString($data.post.location),
              1
              /* TEXT */
            )
          ])) : vue.createCommentVNode("v-if", true)
        ]),
        vue.createElementVNode("view", { class: "article" }, [
          vue.createElementVNode(
            "text",
            { class: "title" },
            vue.toDisplayString($data.post.title),
            1
            /* TEXT */
          ),
          vue.createElementVNode(
            "text",
            { class: "body" },
            vue.toDisplayString($data.post.content),
            1
            /* TEXT */
          ),
          $options.extraMedia.length ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 0,
            class: "media-list"
          }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($options.extraMedia, (img, index) => {
                return vue.openBlock(), vue.createElementBlock("image", {
                  key: img,
                  class: "media-image",
                  src: img,
                  mode: "widthFix",
                  onClick: ($event) => $options.previewMedia(index + 1)
                }, null, 8, ["src", "onClick"]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : vue.createCommentVNode("v-if", true),
          $data.post.tags && $data.post.tags.length ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 1,
            class: "tags"
          }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($data.post.tags, (tag) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  key: tag,
                  class: "tag"
                }, [
                  vue.createElementVNode(
                    "text",
                    { class: "tag-text" },
                    vue.toDisplayString(tag),
                    1
                    /* TEXT */
                  )
                ]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ])) : vue.createCommentVNode("v-if", true)
        ]),
        vue.createElementVNode("view", { class: "divider" }),
        vue.createElementVNode("view", { class: "comments" }, [
          vue.createElementVNode(
            "text",
            { class: "comments-title" },
            vue.toDisplayString($options.commentsTitle),
            1
            /* TEXT */
          ),
          $data.commentsLoading ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 0,
            class: "comments-state"
          }, [
            vue.createElementVNode("text", { class: "state-text" }, "评论加载中…")
          ])) : !$data.comments.length ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 1,
            class: "comments-state"
          }, [
            vue.createElementVNode("text", { class: "state-text" }, "还没有评论，来说两句")
          ])) : (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            { key: 2 },
            vue.renderList($data.comments, (item) => {
              return vue.openBlock(), vue.createBlock(_component_comment_item, {
                key: item.id,
                comment: item,
                onLike: $options.onCommentLike
              }, null, 8, ["comment", "onLike"]);
            }),
            128
            /* KEYED_FRAGMENT */
          )),
          vue.createElementVNode("view", { class: "list-bottom-space" })
        ])
      ])) : (vue.openBlock(), vue.createElementBlock("view", {
        key: 1,
        class: "loading"
      }, [
        vue.createElementVNode(
          "text",
          { class: "loading-text" },
          vue.toDisplayString($data.loading ? "加载中…" : "内容不存在"),
          1
          /* TEXT */
        )
      ])),
      $data.post ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 2,
        class: "input-bar"
      }, [
        $data.recording ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "recording-tip"
        }, [
          vue.createElementVNode("view", { class: "rec-dot" }),
          vue.createElementVNode(
            "text",
            { class: "rec-text" },
            "正在聆听 " + vue.toDisplayString($data.recordSeconds) + "s，松开转文字",
            1
            /* TEXT */
          )
        ])) : vue.createCommentVNode("v-if", true),
        vue.createElementVNode("view", { class: "input-pill" }, [
          $data.inputMode === "text" ? vue.withDirectives((vue.openBlock(), vue.createElementBlock("input", {
            key: 0,
            class: "text-input",
            "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => $data.inputText = $event),
            focus: $data.inputFocused,
            placeholder: "说点什么...",
            "placeholder-class": "text-ph",
            "confirm-type": "send",
            maxlength: 200,
            "cursor-spacing": 24,
            onConfirm: _cache[8] || (_cache[8] = (...args) => $options.submitComment && $options.submitComment(...args)),
            onBlur: _cache[9] || (_cache[9] = ($event) => $data.inputFocused = false)
          }, null, 40, ["focus"])), [
            [vue.vModelText, $data.inputText]
          ]) : (vue.openBlock(), vue.createElementBlock(
            "text",
            {
              key: 1,
              class: "hold-tip",
              onTouchstart: _cache[10] || (_cache[10] = vue.withModifiers((...args) => $options.onVoiceStart && $options.onVoiceStart(...args), ["stop"])),
              onTouchend: _cache[11] || (_cache[11] = vue.withModifiers((...args) => $options.onVoiceEnd && $options.onVoiceEnd(...args), ["stop"])),
              onTouchcancel: _cache[12] || (_cache[12] = vue.withModifiers((...args) => $options.onVoiceCancel && $options.onVoiceCancel(...args), ["stop"]))
            },
            vue.toDisplayString($data.recording ? "松开 结束" : "按住语音转文字"),
            33
            /* TEXT, NEED_HYDRATION */
          )),
          $data.inputMode === "text" && $data.inputText.trim() ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 2,
            class: "send-btn",
            "hover-class": "hover-dim",
            onClick: _cache[13] || (_cache[13] = (...args) => $options.submitComment && $options.submitComment(...args))
          }, [
            vue.createElementVNode("text", { class: "send-text" }, "发送")
          ])) : vue.createCommentVNode("v-if", true),
          vue.createElementVNode("view", {
            class: "round-btn",
            "hover-class": "hover-dim",
            onClick: _cache[14] || (_cache[14] = (...args) => $options.toggleInputMode && $options.toggleInputMode(...args))
          }, [
            $data.inputMode === "text" ? (vue.openBlock(), vue.createElementBlock("view", {
              key: 0,
              class: "mic-icon"
            })) : (vue.openBlock(), vue.createElementBlock("view", {
              key: 1,
              class: "kb-icon"
            }, [
              vue.createElementVNode("view", { class: "kb-dots" }),
              vue.createElementVNode("view", { class: "kb-bar" })
            ]))
          ]),
          vue.createElementVNode("view", {
            class: "round-btn",
            "hover-class": "hover-dim",
            onClick: _cache[15] || (_cache[15] = (...args) => $options.onAdd && $options.onAdd(...args))
          }, [
            vue.createElementVNode("view", { class: "plus-icon" }, [
              vue.createElementVNode("view", { class: "plus-h" }),
              vue.createElementVNode("view", { class: "plus-v" })
            ])
          ])
        ])
      ])) : vue.createCommentVNode("v-if", true)
    ]);
  }
  const PagesCommunityArticleDetail = /* @__PURE__ */ _export_sfc(_sfc_main$h, [["render", _sfc_render$g], ["__scopeId", "data-v-d12fcd43"], ["__file", "D:/jqm-uni-app/jqm_app/pages/community/article-detail.vue"]]);
  const baseUrl = "http://192.168.1.222:6600";
  function getZegoToken(userId, roomId) {
    return new Promise((resolve, reject) => {
      uni.request({
        url: `${baseUrl}/ai/test/zego-token`,
        method: "GET",
        header: {
          "Content-Type": "application/json"
        },
        data: {
          userId,
          roomId
        },
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data);
          } else {
            reject(res);
          }
        },
        fail: (err) => reject(err)
      });
    });
  }
  function startDigitalHuman(params) {
    formatAppLog("log", "at api/zegoApi.js:28", "=====API层收到入参params=====", params);
    return new Promise((resolve, reject) => {
      const sendBody = {
        digital_human_id: params.digital_human_id,
        config_id: params.config_id,
        user_id: params.user_id,
        room_id: params.room_id,
        user_stream_id: params.user_stream_id
      };
      formatAppLog("log", "at api/zegoApi.js:37", "=====实际发给后端的body=====", sendBody);
      uni.request({
        url: `${baseUrl}/ai/test/start-digital-human`,
        method: "POST",
        header: {
          "Content-Type": "application/json"
        },
        data: sendBody,
        success: (res) => {
          if (res.statusCode === 200)
            resolve(res.data);
          else
            reject(res);
        },
        fail: (err) => reject(err)
      });
    });
  }
  function sendAgentTts(instanceId, text) {
    return new Promise((resolve, reject) => {
      uni.request({
        url: `${baseUrl}/ai/test/send-agent-instance-tts`,
        method: "POST",
        header: {
          "Content-Type": "application/json"
        },
        data: {
          agentInstanceId: instanceId,
          text
        },
        success: (res) => {
          if (res.statusCode === 200)
            resolve(res.data);
          else
            reject(res);
        },
        fail: (err) => reject(err)
      });
    });
  }
  function stopAgent(instanceId) {
    return new Promise((resolve, reject) => {
      uni.request({
        url: `${baseUrl}/ai/test/stop`,
        method: "POST",
        header: {
          "Content-Type": "application/json"
        },
        data: {
          agentInstanceId: instanceId
        },
        success: (res) => {
          if (res.statusCode === 200)
            resolve(res.data);
          else
            reject(res);
        },
        fail: (err) => reject(err)
      });
    });
  }
  function getZimToken(userId, userName) {
    return new Promise((resolve, reject) => {
      uni.request({
        url: `${baseUrl}/ai/test/zim-token`,
        method: "GET",
        header: {
          "Content-Type": "application/json"
        },
        data: {
          userId,
          userName
        },
        success: (res) => {
          if (res.statusCode === 200)
            resolve(res.data);
          else
            reject(res);
        },
        fail: (err) => reject(err)
      });
    });
  }
  const { registerUTSInterface, initUTSProxyClass, initUTSElementProxyClass, initUTSProxyFunction, initUTSPackageName, initUTSIndexClassName, initUTSClassName } = uni;
  const name = "zegoZimUts";
  const moduleName = "zego-zim-uts";
  const moduleType = "";
  const errMsg = ``;
  const is_uni_modules = true;
  const pkg = /* @__PURE__ */ initUTSPackageName(name, is_uni_modules);
  registerUTSInterface("IZIMOptions", Object.assign({ moduleName, moduleType, errMsg, package: pkg, class: initUTSClassName(name, "IZIMByJsProxy", is_uni_modules) }, { "methods": { "destroyByJs": { "async": false, "keepAlive": false, "params": [] }, "uploadLogByJs": { "async": true, "keepAlive": false, "params": [] }, "queryLocalFileCacheByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFileCacheQueryConfigJSONObject" }] }, "clearLocalFileCacheByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFileCacheClearConfigJSONObject" }] }, "loginByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMLoginConfigJSONObject" }] }, "logoutByJs": { "async": false, "keepAlive": false, "params": [] }, "renewTokenByJs": { "async": true, "keepAlive": false, "params": [{ "name": "token", "type": "string" }] }, "updateUserNameByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userName", "type": "string" }] }, "updateUserAvatarUrlByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userAvatarUrl", "type": "string" }] }, "updateUserExtendedDataByJs": { "async": true, "keepAlive": false, "params": [{ "name": "extendedData", "type": "string" }] }, "updateUserCustomStatusByJs": { "async": true, "keepAlive": false, "params": [{ "name": "customStatus", "type": "string" }] }, "updateUserOfflinePushRuleByJs": { "async": true, "keepAlive": false, "params": [{ "name": "offlinePushRule", "type": "UTSSDKModulesZegoZimUtsZIMUserOfflinePushRuleJSONObject" }] }, "querySelfUserInfoByJs": { "async": true, "keepAlive": false, "params": [] }, "queryUsersInfoByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMUsersInfoQueryConfigJSONObject" }] }, "subscribeUsersStatusByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMUserStatusSubscribeConfigJSONObject" }] }, "unsubscribeUsersStatusByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }] }, "queryUsersStatusByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }] }, "querySubscribedUserStatusListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMSubscribedUserStatusQueryConfigJSONObject" }] }, "queryConversationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "queryConversationListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMConversationQueryConfigJSONObject" }, { "name": "option", "type": "UTSSDKModulesZegoZimUtsZIMConversationFilterOptionJSONObject" }] }, "queryConversationPinnedListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMConversationQueryConfigJSONObject" }] }, "queryConversationTotalUnreadMessageCountByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMConversationTotalUnreadMessageCountQueryConfigJSONObject" }] }, "deleteConversationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMConversationDeleteConfigJSONObject" }] }, "deleteAllConversationsByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMConversationDeleteConfigJSONObject" }] }, "deleteAllConversationMessagesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageDeleteConfigJSONObject" }] }, "clearConversationUnreadMessageCountByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "clearConversationTotalUnreadMessageCountByJs": { "async": true, "keepAlive": false, "params": [] }, "updateConversationPinnedStateByJs": { "async": true, "keepAlive": false, "params": [{ "name": "isPinned", "type": "boolean" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "setConversationDraftByJs": { "async": true, "keepAlive": false, "params": [{ "name": "draft", "type": "string" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "setConversationMarkByJs": { "async": true, "keepAlive": false, "params": [{ "name": "markType", "type": "number" }, { "name": "enable", "type": "boolean" }, { "name": "conversationInfos", "type": "UTSSDKModulesZegoZimUtsZIMConversationBaseInfoJSONObject" }] }, "setConversationNotificationStatusByJs": { "async": true, "keepAlive": false, "params": [{ "name": "status", "type": "ZIMConversationNotificationStatus" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "sendMessageByJs": { "async": true, "keepAlive": true, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "toConversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageSendConfigJSONObject" }, { "name": "notification", "type": "UTSSDKModulesZegoZimUtsZIMMessageSendNotificationJSONObject" }] }, "replyMessageByJs": { "async": true, "keepAlive": true, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "toOriginalMessage", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageSendConfigJSONObject" }, { "name": "notification", "type": "UTSSDKModulesZegoZimUtsZIMMessageSendNotificationJSONObject" }] }, "editMessageByJs": { "async": true, "keepAlive": true, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageEditConfigJSONObject" }, { "name": "notification", "type": "UTSSDKModulesZegoZimUtsZIMMessageSendNotificationJSONObject" }] }, "cancelSendingMessageByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMSendingMessageCancelConfigJSONObject" }] }, "downloadMediaFileByJs": { "async": true, "keepAlive": true, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "fileType", "type": "ZIMMediaFileType" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMediaDownloadConfigJSONObject" }, { "name": "progress", "type": "UTSCallback" }] }, "importLocalMessagesByJs": { "async": true, "keepAlive": true, "params": [{ "name": "folderPath", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageImportConfigJSONObject" }, { "name": "progress", "type": "UTSCallback" }] }, "exportLocalMessagesByJs": { "async": true, "keepAlive": true, "params": [{ "name": "folderPath", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageExportConfigJSONObject" }, { "name": "progress", "type": "UTSCallback" }] }, "deleteMessagesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "messageList", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageDeleteConfigJSONObject" }] }, "deleteAllMessageByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageDeleteConfigJSONObject" }] }, "queryHistoryMessageByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageQueryConfigJSONObject" }] }, "queryMessagesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "messageSeqs", "type": "number" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "insertMessageToLocalDBByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }, { "name": "senderUserID", "type": "string" }] }, "updateMessageLocalExtendedDataByJs": { "async": true, "keepAlive": false, "params": [{ "name": "localExtendedData", "type": "string" }, { "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }] }, "revokeMessageByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageRevokeConfigJSONObject" }] }, "queryCombineMessageDetailByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }] }, "pinMessageByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "isPinned", "type": "boolean" }] }, "queryPinnedMessageListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "sendConversationMessageReceiptReadByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "sendMessageReceiptsReadByJs": { "async": true, "keepAlive": false, "params": [{ "name": "messageList", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "queryMessageReceiptsInfoByJs": { "async": true, "keepAlive": false, "params": [{ "name": "messageList", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "queryGroupMessageReceiptReadMemberListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupMessageReceiptMemberQueryConfigJSONObject" }] }, "queryGroupMessageReceiptUnreadMemberListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupMessageReceiptMemberQueryConfigJSONObject" }] }, "addMessageReactionByJs": { "async": true, "keepAlive": false, "params": [{ "name": "reactionType", "type": "string" }, { "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }] }, "deleteMessageReactionByJs": { "async": true, "keepAlive": false, "params": [{ "name": "reactionType", "type": "string" }, { "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }] }, "queryMessageReactionUserListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageReactionUserQueryConfigJSONObject" }] }, "queryMessageRepliedListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageRepliedListQueryConfigJSONObject" }] }, "createRoomByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomInfo", "type": "UTSSDKModulesZegoZimUtsZIMRoomInfoJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomAdvancedConfigJSONObject" }] }, "enterRoomByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomInfo", "type": "UTSSDKModulesZegoZimUtsZIMRoomInfoJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomAdvancedConfigJSONObject" }] }, "switchRoomByJs": { "async": true, "keepAlive": false, "params": [{ "name": "fromRoomID", "type": "string" }, { "name": "toRoomInfo", "type": "UTSSDKModulesZegoZimUtsZIMRoomInfoJSONObject" }, { "name": "isCreateWhenRoomNotExisted", "type": "boolean" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomAdvancedConfigJSONObject" }] }, "joinRoomByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }] }, "leaveRoomByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }] }, "leaveAllRoomByJs": { "async": true, "keepAlive": false, "params": [] }, "queryRoomMembersByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "roomID", "type": "string" }] }, "queryRoomMemberListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomMemberQueryConfigJSONObject" }] }, "queryRoomOnlineMemberCountByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }] }, "setRoomAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomAttributes", "type": "UTSJSONObject" }, { "name": "roomID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomAttributesSetConfigJSONObject" }] }, "deleteRoomAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "keys", "type": "string" }, { "name": "roomID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomAttributesDeleteConfigJSONObject" }] }, "beginRoomAttributesBatchOperationByJs": { "async": false, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomAttributesBatchOperationConfigJSONObject" }] }, "endRoomAttributesBatchOperationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }] }, "queryRoomAllAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }] }, "setRoomMembersAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "attributes", "type": "UTSJSONObject" }, { "name": "userIDs", "type": "string" }, { "name": "roomID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomMemberAttributesSetConfigJSONObject" }] }, "queryRoomMembersAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "roomID", "type": "string" }] }, "queryRoomMemberAttributesListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomMemberAttributesQueryConfigJSONObject" }] }, "createGroupByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupInfo", "type": "UTSSDKModulesZegoZimUtsZIMGroupInfoJSONObject" }, { "name": "userIDs", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupAdvancedConfigJSONObject" }] }, "joinGroupByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }] }, "leaveGroupByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }] }, "dismissGroupByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }] }, "queryGroupInfoByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }] }, "queryGroupListByJs": { "async": true, "keepAlive": false, "params": [] }, "updateGroupNameByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupName", "type": "string" }, { "name": "groupID", "type": "string" }] }, "updateGroupAvatarUrlByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupAvatarUrl", "type": "string" }, { "name": "groupID", "type": "string" }] }, "updateGroupNoticeByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupNotice", "type": "string" }, { "name": "groupID", "type": "string" }] }, "updateGroupAliasByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupAlias", "type": "string" }, { "name": "groupID", "type": "string" }] }, "muteGroupByJs": { "async": true, "keepAlive": false, "params": [{ "name": "isMute", "type": "boolean" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupMuteConfigJSONObject" }] }, "setGroupAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupAttributes", "type": "UTSJSONObject" }, { "name": "groupID", "type": "string" }] }, "deleteGroupAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "keys", "type": "string" }, { "name": "groupID", "type": "string" }] }, "queryGroupAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "keys", "type": "string" }, { "name": "groupID", "type": "string" }] }, "queryGroupAllAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }] }, "setGroupMemberRoleByJs": { "async": true, "keepAlive": false, "params": [{ "name": "role", "type": "number" }, { "name": "forUserID", "type": "string" }, { "name": "groupID", "type": "string" }] }, "setGroupMemberNicknameByJs": { "async": true, "keepAlive": false, "params": [{ "name": "nickname", "type": "string" }, { "name": "forUserID", "type": "string" }, { "name": "groupID", "type": "string" }] }, "transferGroupOwnerByJs": { "async": true, "keepAlive": false, "params": [{ "name": "toUserID", "type": "string" }, { "name": "groupID", "type": "string" }] }, "inviteUsersIntoGroupByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "groupID", "type": "string" }] }, "kickGroupMembersByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "groupID", "type": "string" }] }, "queryGroupMemberCountByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }] }, "queryGroupMemberInfoByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "groupID", "type": "string" }] }, "queryGroupMemberListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupMemberQueryConfigJSONObject" }] }, "muteGroupMembersByJs": { "async": true, "keepAlive": false, "params": [{ "name": "isMute", "type": "boolean" }, { "name": "userIDs", "type": "string" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupMemberMuteConfigJSONObject" }] }, "queryGroupMemberMutedListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupMemberQueryConfigJSONObject" }] }, "updateGroupJoinModeByJs": { "async": true, "keepAlive": false, "params": [{ "name": "mode", "type": "ZIMGroupJoinMode" }, { "name": "groupID", "type": "string" }] }, "updateGroupInviteModeByJs": { "async": true, "keepAlive": false, "params": [{ "name": "mode", "type": "ZIMGroupInviteMode" }, { "name": "groupID", "type": "string" }] }, "updateGroupBeInviteModeByJs": { "async": true, "keepAlive": false, "params": [{ "name": "mode", "type": "ZIMGroupBeInviteMode" }, { "name": "groupID", "type": "string" }] }, "sendGroupJoinApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupJoinApplicationSendConfigJSONObject" }] }, "acceptGroupJoinApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupJoinApplicationAcceptConfigJSONObject" }] }, "rejectGroupJoinApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupJoinApplicationRejectConfigJSONObject" }] }, "sendGroupInviteApplicationsByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupInviteApplicationSendConfigJSONObject" }] }, "acceptGroupInviteApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "inviterUserID", "type": "string" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupInviteApplicationAcceptConfigJSONObject" }] }, "rejectGroupInviteApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "inviterUserID", "type": "string" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupInviteApplicationRejectConfigJSONObject" }] }, "queryGroupApplicationListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupApplicationListQueryConfigJSONObject" }] }, "callInviteByJs": { "async": true, "keepAlive": false, "params": [{ "name": "invitees", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallInviteConfigJSONObject" }] }, "callCancelByJs": { "async": true, "keepAlive": false, "params": [{ "name": "invitees", "type": "string" }, { "name": "callID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallCancelConfigJSONObject" }] }, "callAcceptByJs": { "async": true, "keepAlive": false, "params": [{ "name": "callID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallAcceptConfigJSONObject" }] }, "callRejectByJs": { "async": true, "keepAlive": false, "params": [{ "name": "callID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallRejectConfigJSONObject" }] }, "callingInviteByJs": { "async": true, "keepAlive": false, "params": [{ "name": "invitees", "type": "string" }, { "name": "callID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallingInviteConfigJSONObject" }] }, "callJoinByJs": { "async": true, "keepAlive": false, "params": [{ "name": "callID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallJoinConfigJSONObject" }] }, "callQuitByJs": { "async": true, "keepAlive": false, "params": [{ "name": "callID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallQuitConfigJSONObject" }] }, "callEndByJs": { "async": true, "keepAlive": false, "params": [{ "name": "callID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallEndConfigJSONObject" }] }, "queryCallInvitationListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallInvitationQueryConfigJSONObject" }] }, "searchLocalConversationsByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMConversationSearchConfigJSONObject" }] }, "searchLocalMessagesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageSearchConfigJSONObject" }] }, "searchGlobalLocalMessagesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageSearchConfigJSONObject" }] }, "searchLocalGroupsByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupSearchConfigJSONObject" }] }, "searchLocalGroupMembersByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupMemberSearchConfigJSONObject" }] }, "searchLocalFriendsByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendSearchConfigJSONObject" }] }, "addFriendByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendAddConfigJSONObject" }] }, "deleteFriendsByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendDeleteConfigJSONObject" }] }, "checkFriendsRelationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendRelationCheckConfigJSONObject" }] }, "updateFriendAliasByJs": { "async": true, "keepAlive": false, "params": [{ "name": "friendAlias", "type": "string" }, { "name": "userID", "type": "string" }] }, "updateFriendAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "friendAttributes", "type": "UTSJSONObject" }, { "name": "userID", "type": "string" }] }, "queryFriendsInfoByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }] }, "queryFriendListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendListQueryConfigJSONObject" }] }, "sendFriendApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendApplicationSendConfigJSONObject" }] }, "acceptFriendApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendApplicationAcceptConfigJSONObject" }] }, "rejectFriendApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendApplicationRejectConfigJSONObject" }] }, "queryFriendApplicationListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendApplicationListQueryConfigJSONObject" }] }, "addUsersToBlacklistByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }] }, "removeUsersFromBlacklistByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }] }, "checkUserIsInBlacklistByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }] }, "queryBlacklistByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMBlacklistQueryConfigJSONObject" }] }, "onErrorByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onConnectionStateChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onTokenWillExpireByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onUserInfoUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onUserStatusUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onUserRuleUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onConversationsAllDeletedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onConversationChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onConversationSyncStateChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onConversationTotalUnreadMessageCountUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onConversationMessageReceiptChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageRevokeReceivedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageReceiptChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageReactionsChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageRepliedCountChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageRepliedInfoChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessagePinStatusChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageDeletedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageEditedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageSentStatusChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onBroadcastMessageReceivedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onPeerMessageReceivedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupMessageReceivedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onRoomMessageReceivedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onRoomStateChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onRoomMemberJoinedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onRoomMemberLeftByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onRoomAttributesUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onRoomAttributesBatchUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onRoomMemberAttributesUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupStateChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupNameUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupAvatarUrlUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupNoticeUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupAliasUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupAttributesUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupMutedInfoUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupVerifyInfoUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupApplicationListChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupApplicationUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupMemberStateChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupMemberInfoUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onCallInvitationCreatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onCallInvitationReceivedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onCallInvitationCancelledByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onCallInvitationTimeoutByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onCallInvitationEndedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onCallUserStateChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onBlacklistChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onFriendListChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onFriendInfoUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onFriendApplicationListChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onFriendApplicationUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] } }, "props": [], "setters": {} }));
  const ZIM = /* @__PURE__ */ initUTSProxyClass(Object.assign({ moduleName, moduleType, errMsg, package: pkg, class: initUTSClassName(name, "ZIMByJs", is_uni_modules) }, { "constructor": { "params": [{ "name": "nzim", "type": "NZIM" }] }, "methods": { "putNextMessageByJs": { "async": false, "keepAlive": false, "params": [{ "name": "msgObj", "type": "NZIMMessage" }] }, "putNextConversationByJs": { "async": false, "keepAlive": false, "params": [{ "name": "convObj", "type": "NZIMConversation" }] }, "destroyByJs": { "async": false, "keepAlive": false, "params": [] }, "uploadLogByJs": { "async": true, "keepAlive": false, "params": [] }, "queryLocalFileCacheByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFileCacheQueryConfigJSONObject" }] }, "clearLocalFileCacheByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFileCacheClearConfigJSONObject" }] }, "loginByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMLoginConfigJSONObject" }] }, "logoutByJs": { "async": false, "keepAlive": false, "params": [] }, "renewTokenByJs": { "async": true, "keepAlive": false, "params": [{ "name": "token", "type": "string" }] }, "updateUserNameByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userName", "type": "string" }] }, "updateUserAvatarUrlByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userAvatarUrl", "type": "string" }] }, "updateUserExtendedDataByJs": { "async": true, "keepAlive": false, "params": [{ "name": "extendedData", "type": "string" }] }, "updateUserCustomStatusByJs": { "async": true, "keepAlive": false, "params": [{ "name": "customStatus", "type": "string" }] }, "updateUserOfflinePushRuleByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMUserOfflinePushRuleJSONObject" }] }, "querySelfUserInfoByJs": { "async": true, "keepAlive": false, "params": [] }, "queryUsersInfoByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMUsersInfoQueryConfigJSONObject" }] }, "subscribeUsersStatusByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMUserStatusSubscribeConfigJSONObject" }] }, "unsubscribeUsersStatusByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }] }, "queryUsersStatusByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }] }, "querySubscribedUserStatusListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMSubscribedUserStatusQueryConfigJSONObject" }] }, "queryConversationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "queryConversationListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMConversationQueryConfigJSONObject" }, { "name": "option", "type": "UTSSDKModulesZegoZimUtsZIMConversationFilterOptionJSONObject" }] }, "queryConversationPinnedListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMConversationQueryConfigJSONObject" }] }, "queryConversationTotalUnreadMessageCountByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMConversationTotalUnreadMessageCountQueryConfigJSONObject" }] }, "deleteConversationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMConversationDeleteConfigJSONObject" }] }, "deleteAllConversationsByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMConversationDeleteConfigJSONObject" }] }, "deleteAllConversationMessagesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageDeleteConfigJSONObject" }] }, "clearConversationUnreadMessageCountByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "clearConversationTotalUnreadMessageCountByJs": { "async": true, "keepAlive": false, "params": [] }, "updateConversationPinnedStateByJs": { "async": true, "keepAlive": false, "params": [{ "name": "isPinned", "type": "boolean" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "setConversationDraftByJs": { "async": true, "keepAlive": false, "params": [{ "name": "draft", "type": "string" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "setConversationMarkByJs": { "async": true, "keepAlive": false, "params": [{ "name": "markType", "type": "number" }, { "name": "enable", "type": "boolean" }, { "name": "conversationInfos", "type": "UTSSDKModulesZegoZimUtsZIMConversationBaseInfoJSONObject" }] }, "setConversationNotificationStatusByJs": { "async": true, "keepAlive": false, "params": [{ "name": "status", "type": "ZIMConversationNotificationStatus" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "sendMessageByJs": { "async": true, "keepAlive": true, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "toConversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageSendConfigJSONObject" }, { "name": "notification", "type": "UTSSDKModulesZegoZimUtsZIMMessageSendNotificationJSONObject" }] }, "replyMessageByJs": { "async": true, "keepAlive": true, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "toOriginalMessage", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageSendConfigJSONObject" }, { "name": "notification", "type": "UTSSDKModulesZegoZimUtsZIMMessageSendNotificationJSONObject" }] }, "editMessageByJs": { "async": true, "keepAlive": true, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageEditConfigJSONObject" }, { "name": "notification", "type": "UTSSDKModulesZegoZimUtsZIMMessageSendNotificationJSONObject" }] }, "cancelSendingMessageByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMSendingMessageCancelConfigJSONObject" }] }, "downloadMediaFileByJs": { "async": true, "keepAlive": true, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "fileType", "type": "ZIMMediaFileType" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMediaDownloadConfigJSONObject" }, { "name": "progress", "type": "UTSCallback" }] }, "importLocalMessagesByJs": { "async": true, "keepAlive": true, "params": [{ "name": "folderPath", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageImportConfigJSONObject" }, { "name": "progress", "type": "UTSCallback" }] }, "exportLocalMessagesByJs": { "async": true, "keepAlive": true, "params": [{ "name": "folderPath", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageExportConfigJSONObject" }, { "name": "progress", "type": "UTSCallback" }] }, "deleteMessagesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "messageList", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageDeleteConfigJSONObject" }] }, "deleteAllMessageByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageDeleteConfigJSONObject" }] }, "queryHistoryMessageByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageQueryConfigJSONObject" }] }, "queryMessagesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "messageSeqs", "type": "number" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "insertMessageToLocalDBByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }, { "name": "senderUserID", "type": "string" }] }, "updateMessageLocalExtendedDataByJs": { "async": true, "keepAlive": false, "params": [{ "name": "localExtendedData", "type": "string" }, { "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }] }, "revokeMessageByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageRevokeConfigJSONObject" }] }, "queryCombineMessageDetailByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }] }, "pinMessageByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "isPinned", "type": "boolean" }] }, "queryPinnedMessageListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "sendConversationMessageReceiptReadByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "sendMessageReceiptsReadByJs": { "async": true, "keepAlive": false, "params": [{ "name": "messageList", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "queryMessageReceiptsInfoByJs": { "async": true, "keepAlive": false, "params": [{ "name": "messageList", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }] }, "queryGroupMessageReceiptReadMemberListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupMessageReceiptMemberQueryConfigJSONObject" }] }, "queryGroupMessageReceiptUnreadMemberListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupMessageReceiptMemberQueryConfigJSONObject" }] }, "addMessageReactionByJs": { "async": true, "keepAlive": false, "params": [{ "name": "reactionType", "type": "string" }, { "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }] }, "deleteMessageReactionByJs": { "async": true, "keepAlive": false, "params": [{ "name": "reactionType", "type": "string" }, { "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }] }, "queryMessageReactionUserListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageReactionUserQueryConfigJSONObject" }] }, "queryMessageRepliedListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "message", "type": "UTSSDKModulesZegoZimUtsZIMMessageJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageRepliedListQueryConfigJSONObject" }] }, "createRoomByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomInfo", "type": "UTSSDKModulesZegoZimUtsZIMRoomInfoJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomAdvancedConfigJSONObject" }] }, "enterRoomByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomInfo", "type": "UTSSDKModulesZegoZimUtsZIMRoomInfoJSONObject" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomAdvancedConfigJSONObject" }] }, "switchRoomByJs": { "async": true, "keepAlive": false, "params": [{ "name": "fromRoomID", "type": "string" }, { "name": "toRoomInfo", "type": "UTSSDKModulesZegoZimUtsZIMRoomInfoJSONObject" }, { "name": "isCreateWhenRoomNotExisted", "type": "boolean" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomAdvancedConfigJSONObject" }] }, "joinRoomByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }] }, "leaveRoomByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }] }, "leaveAllRoomByJs": { "async": true, "keepAlive": false, "params": [] }, "queryRoomMembersByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "roomID", "type": "string" }] }, "queryRoomMemberListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomMemberQueryConfigJSONObject" }] }, "queryRoomOnlineMemberCountByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }] }, "setRoomAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomAttributes", "type": "UTSJSONObject" }, { "name": "roomID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomAttributesSetConfigJSONObject" }] }, "deleteRoomAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "keys", "type": "string" }, { "name": "roomID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomAttributesDeleteConfigJSONObject" }] }, "beginRoomAttributesBatchOperationByJs": { "async": false, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomAttributesBatchOperationConfigJSONObject" }] }, "endRoomAttributesBatchOperationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }] }, "queryRoomAllAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }] }, "setRoomMembersAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "attributes", "type": "UTSJSONObject" }, { "name": "userIDs", "type": "string" }, { "name": "roomID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomMemberAttributesSetConfigJSONObject" }] }, "queryRoomMembersAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "roomID", "type": "string" }] }, "queryRoomMemberAttributesListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "roomID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMRoomMemberAttributesQueryConfigJSONObject" }] }, "createGroupByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupInfo", "type": "UTSSDKModulesZegoZimUtsZIMGroupInfoJSONObject" }, { "name": "userIDs", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupAdvancedConfigJSONObject" }] }, "joinGroupByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }] }, "leaveGroupByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }] }, "dismissGroupByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }] }, "queryGroupInfoByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }] }, "queryGroupListByJs": { "async": true, "keepAlive": false, "params": [] }, "updateGroupNameByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupName", "type": "string" }, { "name": "groupID", "type": "string" }] }, "updateGroupAvatarUrlByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupAvatarUrl", "type": "string" }, { "name": "groupID", "type": "string" }] }, "updateGroupNoticeByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupNotice", "type": "string" }, { "name": "groupID", "type": "string" }] }, "updateGroupAliasByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupAlias", "type": "string" }, { "name": "groupID", "type": "string" }] }, "muteGroupByJs": { "async": true, "keepAlive": false, "params": [{ "name": "isMute", "type": "boolean" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupMuteConfigJSONObject" }] }, "setGroupAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupAttributes", "type": "UTSJSONObject" }, { "name": "groupID", "type": "string" }] }, "deleteGroupAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "keys", "type": "string" }, { "name": "groupID", "type": "string" }] }, "queryGroupAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "keys", "type": "string" }, { "name": "groupID", "type": "string" }] }, "queryGroupAllAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }] }, "setGroupMemberRoleByJs": { "async": true, "keepAlive": false, "params": [{ "name": "role", "type": "number" }, { "name": "forUserID", "type": "string" }, { "name": "groupID", "type": "string" }] }, "setGroupMemberNicknameByJs": { "async": true, "keepAlive": false, "params": [{ "name": "nickname", "type": "string" }, { "name": "forUserID", "type": "string" }, { "name": "groupID", "type": "string" }] }, "transferGroupOwnerByJs": { "async": true, "keepAlive": false, "params": [{ "name": "toUserID", "type": "string" }, { "name": "groupID", "type": "string" }] }, "inviteUsersIntoGroupByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "groupID", "type": "string" }] }, "kickGroupMembersByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "groupID", "type": "string" }] }, "queryGroupMemberCountByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }] }, "queryGroupMemberInfoByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "groupID", "type": "string" }] }, "queryGroupMemberListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupMemberQueryConfigJSONObject" }] }, "muteGroupMembersByJs": { "async": true, "keepAlive": false, "params": [{ "name": "isMute", "type": "boolean" }, { "name": "userIDs", "type": "string" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupMemberMuteConfigJSONObject" }] }, "queryGroupMemberMutedListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupMemberQueryConfigJSONObject" }] }, "updateGroupJoinModeByJs": { "async": true, "keepAlive": false, "params": [{ "name": "mode", "type": "ZIMGroupJoinMode" }, { "name": "groupID", "type": "string" }] }, "updateGroupInviteModeByJs": { "async": true, "keepAlive": false, "params": [{ "name": "mode", "type": "ZIMGroupInviteMode" }, { "name": "groupID", "type": "string" }] }, "updateGroupBeInviteModeByJs": { "async": true, "keepAlive": false, "params": [{ "name": "mode", "type": "ZIMGroupBeInviteMode" }, { "name": "groupID", "type": "string" }] }, "sendGroupJoinApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupJoinApplicationSendConfigJSONObject" }] }, "acceptGroupJoinApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupJoinApplicationAcceptConfigJSONObject" }] }, "rejectGroupJoinApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupJoinApplicationRejectConfigJSONObject" }] }, "sendGroupInviteApplicationsByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupInviteApplicationSendConfigJSONObject" }] }, "acceptGroupInviteApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "inviterUserID", "type": "string" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupInviteApplicationAcceptConfigJSONObject" }] }, "rejectGroupInviteApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "inviterUserID", "type": "string" }, { "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupInviteApplicationRejectConfigJSONObject" }] }, "queryGroupApplicationListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupApplicationListQueryConfigJSONObject" }] }, "callInviteByJs": { "async": true, "keepAlive": false, "params": [{ "name": "invitees", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallInviteConfigJSONObject" }] }, "callCancelByJs": { "async": true, "keepAlive": false, "params": [{ "name": "invitees", "type": "string" }, { "name": "callID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallCancelConfigJSONObject" }] }, "callAcceptByJs": { "async": true, "keepAlive": false, "params": [{ "name": "callID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallAcceptConfigJSONObject" }] }, "callRejectByJs": { "async": true, "keepAlive": false, "params": [{ "name": "callID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallRejectConfigJSONObject" }] }, "callingInviteByJs": { "async": true, "keepAlive": false, "params": [{ "name": "invitees", "type": "string" }, { "name": "callID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallingInviteConfigJSONObject" }] }, "callJoinByJs": { "async": true, "keepAlive": false, "params": [{ "name": "callID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallJoinConfigJSONObject" }] }, "callQuitByJs": { "async": true, "keepAlive": false, "params": [{ "name": "callID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallQuitConfigJSONObject" }] }, "callEndByJs": { "async": true, "keepAlive": false, "params": [{ "name": "callID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallEndConfigJSONObject" }] }, "queryCallInvitationListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCallInvitationQueryConfigJSONObject" }] }, "searchLocalConversationsByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMConversationSearchConfigJSONObject" }] }, "searchLocalMessagesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "conversationID", "type": "string" }, { "name": "conversationType", "type": "ZIMConversationType" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageSearchConfigJSONObject" }] }, "searchGlobalLocalMessagesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMMessageSearchConfigJSONObject" }] }, "searchLocalGroupsByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupSearchConfigJSONObject" }] }, "searchLocalGroupMembersByJs": { "async": true, "keepAlive": false, "params": [{ "name": "groupID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMGroupMemberSearchConfigJSONObject" }] }, "searchLocalFriendsByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendSearchConfigJSONObject" }] }, "addFriendByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendAddConfigJSONObject" }] }, "deleteFriendsByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendDeleteConfigJSONObject" }] }, "checkFriendsRelationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendRelationCheckConfigJSONObject" }] }, "updateFriendAliasByJs": { "async": true, "keepAlive": false, "params": [{ "name": "friendAlias", "type": "string" }, { "name": "userID", "type": "string" }] }, "updateFriendAttributesByJs": { "async": true, "keepAlive": false, "params": [{ "name": "friendAttributes", "type": "UTSJSONObject" }, { "name": "userID", "type": "string" }] }, "queryFriendsInfoByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }] }, "queryFriendListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendListQueryConfigJSONObject" }] }, "sendFriendApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendApplicationSendConfigJSONObject" }] }, "acceptFriendApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendApplicationAcceptConfigJSONObject" }] }, "rejectFriendApplicationByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }, { "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendApplicationRejectConfigJSONObject" }] }, "queryFriendApplicationListByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMFriendApplicationListQueryConfigJSONObject" }] }, "addUsersToBlacklistByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }] }, "removeUsersFromBlacklistByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userIDs", "type": "string" }] }, "checkUserIsInBlacklistByJs": { "async": true, "keepAlive": false, "params": [{ "name": "userID", "type": "string" }] }, "queryBlacklistByJs": { "async": true, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMBlacklistQueryConfigJSONObject" }] }, "onErrorByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onConnectionStateChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onTokenWillExpireByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onUserInfoUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onUserStatusUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onUserRuleUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onConversationsAllDeletedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onConversationChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onConversationSyncStateChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onConversationTotalUnreadMessageCountUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onConversationMessageReceiptChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageRevokeReceivedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageReceiptChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageReactionsChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageRepliedCountChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageRepliedInfoChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessagePinStatusChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageDeletedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageEditedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onMessageSentStatusChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onBroadcastMessageReceivedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onPeerMessageReceivedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupMessageReceivedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onRoomMessageReceivedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onRoomStateChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onRoomMemberJoinedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onRoomMemberLeftByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onRoomAttributesUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onRoomAttributesBatchUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onRoomMemberAttributesUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupStateChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupNameUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupAvatarUrlUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupNoticeUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupAliasUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupAttributesUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupMutedInfoUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupVerifyInfoUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupApplicationListChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupApplicationUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupMemberStateChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onGroupMemberInfoUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onCallInvitationCreatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onCallInvitationReceivedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onCallInvitationCancelledByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onCallInvitationTimeoutByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onCallInvitationEndedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onCallUserStateChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onBlacklistChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onFriendListChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onFriendInfoUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onFriendApplicationListChangedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "onFriendApplicationUpdatedByJs": { "async": false, "keepAlive": true, "params": [{ "name": "callback", "type": "UTSCallback", "default": "UTSNull" }] }, "initZIMByJs": { "async": false, "keepAlive": false, "params": [{ "name": "zim", "type": "NZIM" }] } }, "staticMethods": { "setLogConfigByJs": { "async": false, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMLogConfigJSONObject" }] }, "setCacheConfigByJs": { "async": false, "keepAlive": false, "params": [{ "name": "config", "type": "UTSSDKModulesZegoZimUtsZIMCacheConfigJSONObject" }] }, "setAdvancedConfigByJs": { "async": false, "keepAlive": false, "params": [{ "name": "key", "type": "string" }, { "name": "value", "type": "string" }] }, "setGeofencingConfigByJs": { "async": false, "keepAlive": false, "params": [{ "name": "areaList", "type": "number" }, { "name": "type", "type": "ZIMGeofencingType" }] }, "getVersionByJs": { "async": false, "keepAlive": false, "params": [] }, "createByJs": { "async": false, "keepAlive": false, "params": [{ "name": "appConfig", "type": "UTSSDKModulesZegoZimUtsZIMAppConfigJSONObject" }], "return": { "type": "interface", "options": "IZIMOptions" } }, "getInstanceByJs": { "async": false, "keepAlive": false, "params": [], "return": { "type": "interface", "options": "IZIMOptions" } } }, "props": ["_zim", "_event", "NoInitErr", "nextMessageMap", "nextConversationMap"], "staticProps": ["_instance"], "setters": { "_zim": { "name": "_zim", "type": "NZIM", "default": "UTSNull" }, "_event": { "name": "_event", "type": "UTSSDKModulesZegoZimUtsZIMEventHandlerImplJSONObject", "default": "UTSNull" } }, "staticSetters": { "_instance": { "name": "_instance", "type": "IZIM", "default": "UTSNull" } } }));
  const ZIM_CONV = {
    PEER: 0,
    ROOM: 1,
    GROUP: 2
  };
  const ZIM_APP_ID = 1858989743;
  const TOKEN_OVERRIDE = "";
  const utsAdapter = {
    create(appID) {
      return ZIM.create({
        appID,
        appSign: ""
      });
    },
    login(instance, userID, userName, token) {
      return instance.login(userID, {
        token,
        userName,
        customStatus: "",
        isOfflineLogin: false
      });
    },
    bindEvents(instance, handlers2) {
      instance.onConnectionStateChanged((data) => {
        handlers2.onState(data || {});
      });
      instance.onPeerMessageReceived((data) => {
        handlers2.onMessage(data && data.messageList || [], data && data.fromConversationID || "", ZIM_CONV.PEER);
      });
      instance.onRoomMessageReceived((data) => {
        handlers2.onMessage(data && data.messageList || [], data && data.fromConversationID || "", ZIM_CONV.ROOM);
      });
      instance.onTokenWillExpire(() => {
        handlers2.onTokenExpire();
      });
    },
    send(instance, text, conversationID, conversationType) {
      return instance.sendMessage({
        type: 1,
        message: text
      }, conversationID, conversationType, {
        priority: 1
      });
    },
    history(instance, conversationID, conversationType, count) {
      return instance.queryHistoryMessage(conversationID, conversationType, {
        count,
        reverse: true
      });
    },
    async enterRoom(instance, roomID) {
      try {
        await instance.enterRoom({
          roomID,
          roomName: roomID
        });
      } catch (e) {
        await instance.joinRoom(roomID);
      }
    },
    leaveRoom(instance, roomID) {
      return instance.leaveRoom(roomID);
    },
    renewToken(instance, token) {
      return instance.renewToken(token);
    },
    destroy(instance) {
      instance.destroy();
    }
  };
  function getAdapter() {
    let adapter2 = null;
    adapter2 = utsAdapter;
    return adapter2;
  }
  let zim = null;
  let adapter = null;
  let loginTask = null;
  let me = null;
  let status = "idle";
  let eventsBound = false;
  const messageHandlers = /* @__PURE__ */ new Set();
  const statusHandlers = /* @__PURE__ */ new Set();
  function setStatus(next) {
    if (status === next)
      return;
    status = next;
    statusHandlers.forEach((fn) => {
      try {
        fn(status);
      } catch (e) {
      }
    });
  }
  function onZimStatus(fn) {
    statusHandlers.add(fn);
    try {
      fn(status);
    } catch (e) {
    }
    return () => statusHandlers.delete(fn);
  }
  function onZimMessage(fn) {
    messageHandlers.add(fn);
    return () => messageHandlers.delete(fn);
  }
  function getZimUser() {
    let user = null;
    try {
      user = uni.getStorageSync("zim_user");
    } catch (e) {
    }
    if (!user || !user.userID) {
      user = {
        userID: "guest_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        userName: "我"
      };
      try {
        uni.setStorageSync("zim_user", user);
      } catch (e) {
      }
    }
    return user;
  }
  function pickToken(res) {
    if (!res)
      return "";
    if (typeof res === "string")
      return res;
    if (res.token)
      return res.token;
    if (res.Token)
      return res.Token;
    if (res.data) {
      if (typeof res.data === "string")
        return res.data;
      if (res.data.token)
        return res.data.token;
    }
    return "";
  }
  function bindEvents(instance) {
    if (eventsBound)
      return;
    eventsBound = true;
    adapter.bindEvents(instance, {
      onState(data) {
        const state = data && data.state;
        if (state === 2)
          setStatus("connected");
        else if (state === 1)
          setStatus("connecting");
        else if (state === 3)
          setStatus("reconnecting");
        else
          setStatus("idle");
      },
      onMessage(messageList, conversationID, conversationType) {
        (messageList || []).forEach((raw) => {
          const msg = Object.assign({}, raw, {
            conversationID,
            conversationType
          });
          messageHandlers.forEach((fn) => {
            try {
              fn(msg);
            } catch (e) {
            }
          });
        });
      },
      onTokenExpire() {
        refreshToken();
      }
    });
  }
  async function refreshToken() {
    try {
      const user = getZimUser();
      const token = TOKEN_OVERRIDE || pickToken(await getZimToken(user.userID, user.userName));
      if (token && zim && adapter)
        adapter.renewToken(zim, token);
    } catch (e) {
      formatAppLog("warn", "at common/zim.js:224", "[zim] renew token failed", e);
    }
  }
  function ensureZimLogin() {
    if (status === "connected" && zim)
      return Promise.resolve(me);
    if (loginTask)
      return loginTask;
    loginTask = (async () => {
      adapter = getAdapter();
      if (!adapter)
        throw new Error("当前平台未安装 ZIM SDK");
      me = getZimUser();
      setStatus("connecting");
      let token = TOKEN_OVERRIDE;
      if (!token) {
        const res = await getZimToken(me.userID, me.userName);
        token = pickToken(res);
      }
      if (!token)
        throw new Error("未获取到 ZIM token");
      if (!zim) {
        zim = adapter.create(ZIM_APP_ID);
        if (!zim)
          throw new Error("ZIM 初始化失败（检查 AppID）");
        bindEvents(zim);
      }
      await adapter.login(zim, me.userID, me.userName, token);
      setStatus("connected");
      return me;
    })();
    loginTask.catch((err) => {
      formatAppLog("warn", "at common/zim.js:261", "[zim] login failed, fallback to local mode:", err && err.message);
      setStatus("local");
      loginTask = null;
    });
    return loginTask;
  }
  async function enterZimRoom(roomID) {
    await ensureZimLogin();
    if (!zim || !adapter)
      throw new Error("ZIM 未登录");
    await adapter.enterRoom(zim, roomID);
    return roomID;
  }
  async function sendZimText(text, conversationID, conversationType) {
    await ensureZimLogin();
    if (!zim || !adapter)
      throw new Error("ZIM 未登录");
    return adapter.send(zim, text, conversationID, conversationType);
  }
  async function queryZimHistory(conversationID, conversationType, count) {
    await ensureZimLogin();
    if (!zim || !adapter)
      throw new Error("ZIM 未登录");
    const res = await adapter.history(zim, conversationID, conversationType, count || 30);
    const list = res && res.messageList || [];
    return list.slice().sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
  }
  function leaveZimRoom(roomID) {
    if (!zim || !adapter || status !== "connected")
      return Promise.resolve();
    return Promise.resolve(adapter.leaveRoom(zim, roomID)).catch(() => {
    });
  }
  const _imports_1$3 = "/static/community/vector_5.png";
  const _imports_0$4 = "/static/icon/phone.png";
  const _sfc_main$g = {
    data() {
      return {
        characterId: "",
        character: null,
        messages: [],
        showPersona: true,
        typing: false,
        sending: false,
        inputMode: "voice",
        inputText: "",
        inputFocused: false,
        recording: false,
        recordStartAt: 0,
        recordSeconds: 0,
        recordTimer: null,
        scrollTarget: "",
        audioCtx: null,
        zimReady: false,
        zimBotId: "",
        zimMode: "http",
        zimAwaitReply: false,
        zimOffMessage: null,
        zimStreaming: false,
        zimFinalizeTimer: null,
        zimReplyTimeout: null
      };
    },
    computed: {
      likesText() {
        return this.character ? formatCount(this.character.stats.likes) : "0";
      },
      timeLabel() {
        const first = this.messages.find((item) => item.time);
        return first ? first.time : "";
      },
      latestAiMessage() {
        for (let i = this.messages.length - 1; i >= 0; i -= 1) {
          if (this.messages[i].role === "ai")
            return this.messages[i];
        }
        return null;
      }
    },
    onLoad(options = {}) {
      this.characterId = String(options.id || options.characterId || "");
      if (!this.characterId) {
        uni.showToast({
          title: "缺少角色 ID",
          icon: "none"
        });
        return;
      }
      this.load();
    },
    onUnload() {
      this.clearRecordTimer();
      cancelRecord();
      this.clearZimTimers();
      if (this.zimOffMessage) {
        this.zimOffMessage();
        this.zimOffMessage = null;
      }
      if (this.audioCtx) {
        this.audioCtx.destroy();
        this.audioCtx = null;
      }
    },
    methods: {
      load() {
        Promise.all([
          getAiCharacter({
            id: this.characterId
          }),
          getAiMessages({
            characterId: this.characterId
          })
        ]).then((res) => {
          this.character = res[0];
          this.messages = res[1] || [];
          this.zimBotId = this.character && this.character.zimBotId || "";
          this.zimMode = this.character && this.character.zimMode || "http";
          this.initZimChat();
          this.$nextTick(() => {
            this.scrollToBottom();
          });
        }).catch((err) => {
          uni.showToast({
            title: err && err.message || "角色加载失败",
            icon: "none"
          });
        });
      },
      initZimChat() {
        if (!this.zimBotId)
          return;
        this.zimOffMessage = onZimMessage((msg) => this.onZimMessage(msg));
        ensureZimLogin().then(() => {
          this.zimReady = true;
        }).catch((err) => {
          this.zimReady = false;
          formatAppLog("warn", "at pages/community/ai-chat.vue:248", "[ai-chat] ZIM 登录失败，回退 HTTP", err && err.message);
        });
      },
      onZimMessage(msg) {
        if (!msg || msg.conversationType !== ZIM_CONV.PEER)
          return;
        if (!this.zimAwaitReply)
          return;
        const from = msg.conversationID || msg.fromUserID || msg.senderUserID || "";
        if (this.zimBotId && from && from !== this.zimBotId)
          return;
        if (this.zimBotId && msg.senderUserID && msg.senderUserID !== this.zimBotId)
          return;
        const text = typeof msg.message === "string" ? msg.message : msg.message && msg.message.message || "";
        if (!text)
          return;
        this.appendZimChunk(text);
      },
      appendZimChunk(text) {
        this.clearZimTimers();
        this.typing = false;
        let target = null;
        for (let i = this.messages.length - 1; i >= 0; i -= 1) {
          if (this.messages[i].streaming) {
            target = this.messages[i];
            break;
          }
        }
        if (!target) {
          target = {
            id: "zim_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5),
            role: "ai",
            text: "",
            streaming: true
          };
          this.messages.push(target);
          this.zimStreaming = true;
        }
        target.text += text;
        this.$nextTick(() => this.scrollToBottom());
        this.zimFinalizeTimer = setTimeout(() => {
          this.finalizeZimStream();
        }, 1500);
      },
      finalizeZimStream() {
        this.zimStreaming = false;
        this.zimAwaitReply = false;
        this.typing = false;
        this.sending = false;
        this.messages.forEach((item) => {
          if (item.streaming)
            item.streaming = false;
        });
        this.clearZimTimers();
        this.$nextTick(() => this.scrollToBottom());
      },
      clearZimTimers() {
        if (this.zimFinalizeTimer) {
          clearTimeout(this.zimFinalizeTimer);
          this.zimFinalizeTimer = null;
        }
        if (this.zimReplyTimeout) {
          clearTimeout(this.zimReplyTimeout);
          this.zimReplyTimeout = null;
        }
      },
      startZimReplyTimeout() {
        if (this.zimReplyTimeout)
          clearTimeout(this.zimReplyTimeout);
        this.zimReplyTimeout = setTimeout(() => {
          if (!this.sending || this.zimStreaming)
            return;
          this.zimAwaitReply = false;
          this.typing = false;
          this.sending = false;
          uni.showToast({
            title: "AI 回复超时，请重试",
            icon: "none"
          });
        }, 35e3);
      },
      scrollToBottom(target) {
        const next = target || "chat-bottom";
        this.scrollTarget = "";
        this.$nextTick(() => {
          this.scrollTarget = next;
        });
      },
      hidePersona() {
        this.showPersona = false;
      },
      onSend() {
        const content = this.inputText.trim();
        if (!content)
          return;
        this.sendText(content);
      },
      sendText(content) {
        const text = String(content || "").trim();
        if (!text || this.sending)
          return;
        if (this.inputMode === "text" && typeof uni.hideKeyboard === "function")
          uni.hideKeyboard();
        this.messages.push({
          id: "local_" + Date.now(),
          role: "user",
          text
        });
        this.inputText = "";
        this.sending = true;
        this.typing = true;
        this.showPersona = false;
        this.scrollToBottom("chat-typing");
        if (this.zimReady && this.zimBotId) {
          this.sendViaZim(text);
        } else {
          this.sendViaHttp(text);
        }
      },
      sendViaZim(text) {
        const zimUserId = getZimUser().userID;
        this.zimAwaitReply = true;
        sendZimText(text, this.zimBotId, ZIM_CONV.PEER).then(() => {
          this.startZimReplyTimeout();
          if (this.zimMode === "callback")
            return;
          triggerZimReply({
            characterId: this.characterId,
            content: text,
            zimUserId
          }).catch((err) => {
            this.zimAwaitReply = false;
            this.typing = false;
            this.sending = false;
            uni.showToast({
              title: err && err.message || "AI 回复触发失败",
              icon: "none"
            });
          });
        }).catch((err) => {
          formatAppLog("warn", "at pages/community/ai-chat.vue:381", "[ai-chat] ZIM 发送失败，回退 HTTP", err && err.message);
          this.sendViaHttp(text);
        });
      },
      sendViaHttp(text) {
        this.zimAwaitReply = false;
        sendAiMessage({
          characterId: this.characterId,
          content: text
        }).then((reply) => {
          if (reply)
            this.messages.push(reply);
          this.typing = false;
          this.sending = false;
          this.scrollToBottom();
        }).catch((err) => {
          this.typing = false;
          this.sending = false;
          uni.showToast({
            title: err && err.message || "发送失败，请重试",
            icon: "none"
          });
        });
      },
      toggleInputMode() {
        if (this.inputMode === "voice") {
          this.inputMode = "text";
          this.$nextTick(() => {
            this.inputFocused = true;
          });
          return;
        }
        this.inputFocused = false;
        this.inputMode = "voice";
        if (typeof uni.hideKeyboard === "function")
          uni.hideKeyboard();
      },
      onVoiceStart() {
        if (this.inputMode !== "voice" || this.sending)
          return;
        this.recording = true;
        this.recordStartAt = Date.now();
        this.recordSeconds = 0;
        this.startRecordTimer();
        startRecord({
          onError: () => {
          }
        });
      },
      async onVoiceEnd() {
        if (!this.recording)
          return;
        const elapsed = Date.now() - this.recordStartAt;
        const duration = Math.max(1, Math.round(elapsed / 1e3));
        this.recording = false;
        this.clearRecordTimer();
        const filePath = await stopRecord();
        if (elapsed < 400) {
          uni.showToast({
            title: "按住说话，松开转文字",
            icon: "none"
          });
          return;
        }
        if (!filePath) {
          uni.showToast({
            title: "录音失败，请检查麦克风权限或改用文字输入",
            icon: "none"
          });
          return;
        }
        this.dictate(duration, filePath);
      },
      onVoiceCancel() {
        if (!this.recording)
          return;
        this.recording = false;
        this.clearRecordTimer();
        cancelRecord();
      },
      startRecordTimer() {
        this.clearRecordTimer();
        this.recordTimer = setInterval(() => {
          if (!this.recording)
            return;
          this.recordSeconds += 1;
        }, 1e3);
      },
      clearRecordTimer() {
        if (this.recordTimer) {
          clearInterval(this.recordTimer);
          this.recordTimer = null;
        }
      },
      dictate(duration, filePath) {
        uni.showLoading({
          title: "识别中",
          mask: true
        });
        recognizeVoice({
          characterId: this.characterId,
          duration,
          filePath
        }).then((res) => {
          uni.hideLoading();
          if (res && res.text)
            this.sendText(res.text);
        }).catch((err) => {
          uni.hideLoading();
          uni.showToast({
            title: err && err.message || "语音识别失败，请重试",
            icon: "none"
          });
        });
      },
      toggleLike() {
        if (!this.character)
          return;
        const liked = !this.character.liked;
        this.character.liked = liked;
        this.character.stats.likes += liked ? 1 : -1;
        likeAiCharacter({
          id: this.characterId,
          liked
        }).then((res) => {
          if (res) {
            this.character.liked = res.liked;
            this.character.stats = res.stats;
          }
        }).catch(() => {
          this.character.liked = !liked;
          this.character.stats.likes += liked ? -1 : 1;
        });
      },
      playLatest() {
        const message = this.latestAiMessage;
        if (!message)
          return;
        if (!message.audioUrl) {
          uni.showToast({
            title: "语音播报接口待接入",
            icon: "none"
          });
          return;
        }
        if (!this.audioCtx)
          this.audioCtx = uni.createInnerAudioContext();
        this.audioCtx.src = message.audioUrl;
        this.audioCtx.play();
      },
      openProfile() {
        uni.navigateTo({
          url: "/pages/community/ai-profile?id=" + encodeURIComponent(this.characterId)
        });
      },
      goCall() {
        uni.navigateTo({
          url: "/pages/community/ai-call?id=" + encodeURIComponent(this.characterId)
        });
      },
      onSearch() {
        uni.showToast({
          title: "搜索功能开发中",
          icon: "none"
        });
      },
      onHistory() {
        uni.showToast({
          title: "历史会话接口待接入",
          icon: "none"
        });
      },
      onAdd() {
        uni.showActionSheet({
          itemList: ["拍照", "从相册选择"],
          success: () => {
            uni.showToast({
              title: "图片消息接口待接入",
              icon: "none"
            });
          }
        });
      },
      goBack() {
        const pages = getCurrentPages();
        if (pages && pages.length > 1) {
          uni.navigateBack({
            delta: 1
          });
          return;
        }
        uni.reLaunch({
          url: "/pages/community/community"
        });
      }
    }
  };
  function _sfc_render$f(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      $data.character ? (vue.openBlock(), vue.createElementBlock("image", {
        key: 0,
        class: "page-bg",
        src: $data.character.cover,
        mode: "aspectFill"
      }, null, 8, ["src"])) : vue.createCommentVNode("v-if", true),
      vue.createElementVNode("view", { class: "page-shade" }),
      vue.createElementVNode("view", { class: "status-bar" }),
      vue.createElementVNode("view", { class: "nav" }, [
        vue.createElementVNode("view", {
          class: "back",
          "hover-class": "hover-dim",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
        }, [
          vue.createElementVNode("view", { class: "back-arrow" })
        ]),
        $data.character ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "profile-pill",
          "hover-class": "pill-hover",
          onClick: _cache[1] || (_cache[1] = (...args) => $options.openProfile && $options.openProfile(...args))
        }, [
          vue.createElementVNode("image", {
            class: "pill-avatar",
            src: $data.character.avatar,
            mode: "aspectFill"
          }, null, 8, ["src"]),
          vue.createElementVNode("view", { class: "pill-info" }, [
            vue.createElementVNode(
              "text",
              { class: "pill-name" },
              vue.toDisplayString($data.character.name),
              1
              /* TEXT */
            ),
            vue.createElementVNode(
              "text",
              { class: "pill-role" },
              vue.toDisplayString($data.character.role),
              1
              /* TEXT */
            )
          ])
        ])) : vue.createCommentVNode("v-if", true),
        $data.character ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 1,
          class: "nav-actions"
        }, [
          vue.createElementVNode("view", {
            class: "nav-action",
            "hover-class": "hover-dim",
            onClick: _cache[2] || (_cache[2] = (...args) => $options.onSearch && $options.onSearch(...args))
          }, [
            vue.createElementVNode("view", { class: "search-icon" }),
            vue.createElementVNode("text", { class: "nav-label" }, "搜索")
          ]),
          vue.createElementVNode("view", {
            class: "nav-action",
            "hover-class": "hover-dim",
            onClick: _cache[3] || (_cache[3] = (...args) => $options.toggleLike && $options.toggleLike(...args))
          }, [
            vue.createElementVNode(
              "text",
              {
                class: vue.normalizeClass(["nav-heart", { liked: $data.character.liked }])
              },
              vue.toDisplayString($data.character.liked ? "♥" : "♡"),
              3
              /* TEXT, CLASS */
            ),
            vue.createElementVNode(
              "text",
              { class: "nav-label" },
              vue.toDisplayString($options.likesText),
              1
              /* TEXT */
            )
          ]),
          vue.createElementVNode("view", {
            class: "nav-action",
            "hover-class": "hover-dim",
            onClick: _cache[4] || (_cache[4] = (...args) => $options.onHistory && $options.onHistory(...args))
          }, [
            vue.createElementVNode("view", { class: "clock-icon" }),
            vue.createElementVNode("text", { class: "nav-label" }, "历史")
          ])
        ])) : vue.createCommentVNode("v-if", true)
      ]),
      $data.character ? (vue.openBlock(), vue.createElementBlock(
        "text",
        {
          key: 1,
          class: "ai-mark"
        },
        vue.toDisplayString($data.character.watermark || "内容由 AI 生成"),
        1
        /* TEXT */
      )) : vue.createCommentVNode("v-if", true),
      $data.character && $data.showPersona ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 2,
        class: "persona-card",
        onClick: _cache[5] || (_cache[5] = (...args) => $options.hidePersona && $options.hidePersona(...args))
      }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.character.persona, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              key: item.label,
              class: "persona-line"
            }, [
              vue.createElementVNode(
                "text",
                { class: "persona-label" },
                vue.toDisplayString(item.label) + "：",
                1
                /* TEXT */
              ),
              vue.createElementVNode(
                "text",
                { class: "persona-value" },
                vue.toDisplayString(item.value),
                1
                /* TEXT */
              )
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : vue.createCommentVNode("v-if", true),
      $data.character ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 3,
        class: "chat-area"
      }, [
        vue.createElementVNode("scroll-view", {
          class: "chat-scroll",
          "scroll-y": "",
          "scroll-into-view": $data.scrollTarget,
          "scroll-with-animation": ""
        }, [
          vue.createElementVNode("view", { class: "chat-inner" }, [
            $options.timeLabel ? (vue.openBlock(), vue.createElementBlock(
              "text",
              {
                key: 0,
                class: "time-divider"
              },
              vue.toDisplayString($options.timeLabel),
              1
              /* TEXT */
            )) : vue.createCommentVNode("v-if", true),
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($data.messages, (item) => {
                return vue.openBlock(), vue.createElementBlock(
                  "view",
                  {
                    key: item.id,
                    class: vue.normalizeClass(["msg", item.role])
                  },
                  [
                    vue.createElementVNode(
                      "text",
                      {
                        class: vue.normalizeClass(["bubble", item.role])
                      },
                      vue.toDisplayString(item.text),
                      3
                      /* TEXT, CLASS */
                    )
                  ],
                  2
                  /* CLASS */
                );
              }),
              128
              /* KEYED_FRAGMENT */
            )),
            $data.typing ? (vue.openBlock(), vue.createElementBlock("view", {
              key: 1,
              id: "chat-typing",
              class: "msg ai"
            }, [
              vue.createElementVNode("view", { class: "typing-bubble" }, [
                vue.createElementVNode("view", { class: "typing-dot" }),
                vue.createElementVNode("view", { class: "typing-dot" }),
                vue.createElementVNode("view", { class: "typing-dot" })
              ])
            ])) : vue.createCommentVNode("v-if", true),
            vue.createElementVNode("view", {
              id: "chat-bottom",
              class: "chat-bottom-space"
            })
          ])
        ], 8, ["scroll-into-view"])
      ])) : vue.createCommentVNode("v-if", true),
      $data.character && $options.latestAiMessage ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 4,
        class: "voice-replay",
        "hover-class": "hover-dim",
        onClick: _cache[6] || (_cache[6] = (...args) => $options.playLatest && $options.playLatest(...args))
      }, [
        vue.createElementVNode("image", {
          class: "voice-icon",
          src: _imports_1$3,
          mode: "aspectFit"
        })
      ])) : vue.createCommentVNode("v-if", true),
      $data.recording ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 5,
        class: "record-overlay"
      }, [
        vue.createElementVNode("view", { class: "record-wave" }, [
          (vue.openBlock(), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList(5, (n) => {
              return vue.createElementVNode(
                "view",
                {
                  key: n,
                  class: "record-bar",
                  style: vue.normalizeStyle({ animationDelay: n * 0.08 + "s" })
                },
                null,
                4
                /* STYLE */
              );
            }),
            64
            /* STABLE_FRAGMENT */
          ))
        ]),
        vue.createElementVNode(
          "text",
          { class: "record-text" },
          "正在聆听 " + vue.toDisplayString($data.recordSeconds) + "s，松开发送",
          1
          /* TEXT */
        )
      ])) : vue.createCommentVNode("v-if", true),
      $data.character ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 6,
        class: "input-bar"
      }, [
        vue.createElementVNode("view", { class: "input-pill" }, [
          vue.createElementVNode("view", {
            class: "call-btn",
            "hover-class": "hover-dim",
            onClick: _cache[7] || (_cache[7] = (...args) => $options.goCall && $options.goCall(...args))
          }, [
            vue.createElementVNode("image", {
              class: "call-icon",
              src: _imports_0$4,
              mode: "aspectFit"
            })
          ]),
          $data.inputMode === "text" ? vue.withDirectives((vue.openBlock(), vue.createElementBlock("input", {
            key: 0,
            class: "chat-input",
            "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => $data.inputText = $event),
            focus: $data.inputFocused,
            placeholder: "说点什么...",
            "placeholder-class": "chat-ph",
            "confirm-type": "send",
            maxlength: 500,
            "cursor-spacing": 24,
            onConfirm: _cache[9] || (_cache[9] = (...args) => $options.onSend && $options.onSend(...args)),
            onBlur: _cache[10] || (_cache[10] = ($event) => $data.inputFocused = false)
          }, null, 40, ["focus"])), [
            [vue.vModelText, $data.inputText]
          ]) : (vue.openBlock(), vue.createElementBlock(
            "text",
            {
              key: 1,
              class: "hold-tip",
              onTouchstart: _cache[11] || (_cache[11] = vue.withModifiers((...args) => $options.onVoiceStart && $options.onVoiceStart(...args), ["stop"])),
              onTouchend: _cache[12] || (_cache[12] = vue.withModifiers((...args) => $options.onVoiceEnd && $options.onVoiceEnd(...args), ["stop"])),
              onTouchcancel: _cache[13] || (_cache[13] = vue.withModifiers((...args) => $options.onVoiceCancel && $options.onVoiceCancel(...args), ["stop"]))
            },
            vue.toDisplayString($data.recording ? "松开 发送" : "按住说话"),
            33
            /* TEXT, NEED_HYDRATION */
          )),
          $data.inputMode === "text" && $data.inputText.trim() ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 2,
            class: "send-btn",
            "hover-class": "hover-dim",
            onClick: _cache[14] || (_cache[14] = (...args) => $options.onSend && $options.onSend(...args))
          }, [
            vue.createElementVNode("text", { class: "send-text" }, "发送")
          ])) : vue.createCommentVNode("v-if", true),
          vue.createElementVNode("view", {
            class: "round-btn",
            "hover-class": "hover-dim",
            onClick: _cache[15] || (_cache[15] = (...args) => $options.toggleInputMode && $options.toggleInputMode(...args))
          }, [
            $data.inputMode === "text" ? (vue.openBlock(), vue.createElementBlock("view", {
              key: 0,
              class: "mic-icon"
            })) : (vue.openBlock(), vue.createElementBlock("view", {
              key: 1,
              class: "kb-icon"
            }, [
              vue.createElementVNode("view", { class: "kb-dots" }),
              vue.createElementVNode("view", { class: "kb-bar" })
            ]))
          ]),
          vue.createElementVNode("view", {
            class: "round-btn",
            "hover-class": "hover-dim",
            onClick: _cache[16] || (_cache[16] = (...args) => $options.onAdd && $options.onAdd(...args))
          }, [
            vue.createElementVNode("view", { class: "plus-icon" }, [
              vue.createElementVNode("view", { class: "plus-h" }),
              vue.createElementVNode("view", { class: "plus-v" })
            ])
          ])
        ])
      ])) : vue.createCommentVNode("v-if", true),
      !$data.character ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 7,
        class: "loading"
      }, [
        vue.createElementVNode("text", { class: "loading-text" }, "正在接通…")
      ])) : vue.createCommentVNode("v-if", true)
    ]);
  }
  const PagesCommunityAiChat = /* @__PURE__ */ _export_sfc(_sfc_main$g, [["render", _sfc_render$f], ["__scopeId", "data-v-96ebcca4"], ["__file", "D:/jqm-uni-app/jqm_app/pages/community/ai-chat.vue"]]);
  var ZegoScenario;
  (function(ZegoScenario2) {
    ZegoScenario2[ZegoScenario2["General"] = 0] = "General";
    ZegoScenario2[ZegoScenario2["Communication"] = 1] = "Communication";
    ZegoScenario2[ZegoScenario2["Live"] = 2] = "Live";
    ZegoScenario2[ZegoScenario2["Default"] = 3] = "Default";
    ZegoScenario2[ZegoScenario2["StandardVideoCall"] = 4] = "StandardVideoCall";
    ZegoScenario2[ZegoScenario2["HighQualityVideoCall"] = 5] = "HighQualityVideoCall";
    ZegoScenario2[ZegoScenario2["StandardChatroom"] = 6] = "StandardChatroom";
    ZegoScenario2[ZegoScenario2["HighQualityChatroom"] = 7] = "HighQualityChatroom";
    ZegoScenario2[ZegoScenario2["Broadcast"] = 8] = "Broadcast";
    ZegoScenario2[ZegoScenario2["Karaoke"] = 9] = "Karaoke";
    ZegoScenario2[ZegoScenario2["StandardVoiceCall"] = 10] = "StandardVoiceCall";
  })(ZegoScenario || (ZegoScenario = {}));
  var ZegoRoomMode;
  (function(ZegoRoomMode2) {
    ZegoRoomMode2[ZegoRoomMode2["SingleRoom"] = 0] = "SingleRoom";
    ZegoRoomMode2[ZegoRoomMode2["MultiRoom"] = 1] = "MultiRoom";
  })(ZegoRoomMode || (ZegoRoomMode = {}));
  var ZegoEngineState;
  (function(ZegoEngineState2) {
    ZegoEngineState2[ZegoEngineState2["Start"] = 0] = "Start";
    ZegoEngineState2[ZegoEngineState2["Stop"] = 1] = "Stop";
  })(ZegoEngineState || (ZegoEngineState = {}));
  var ZegoRoomState;
  (function(ZegoRoomState2) {
    ZegoRoomState2[ZegoRoomState2["Disconnected"] = 0] = "Disconnected";
    ZegoRoomState2[ZegoRoomState2["Connecting"] = 1] = "Connecting";
    ZegoRoomState2[ZegoRoomState2["Connected"] = 2] = "Connected";
  })(ZegoRoomState || (ZegoRoomState = {}));
  var ZegoRoomStateChangedReason;
  (function(ZegoRoomStateChangedReason2) {
    ZegoRoomStateChangedReason2[ZegoRoomStateChangedReason2["Logining"] = 0] = "Logining";
    ZegoRoomStateChangedReason2[ZegoRoomStateChangedReason2["Logined"] = 1] = "Logined";
    ZegoRoomStateChangedReason2[ZegoRoomStateChangedReason2["LoginFailed"] = 2] = "LoginFailed";
    ZegoRoomStateChangedReason2[ZegoRoomStateChangedReason2["Reconnecting"] = 3] = "Reconnecting";
    ZegoRoomStateChangedReason2[ZegoRoomStateChangedReason2["Reconnected"] = 4] = "Reconnected";
    ZegoRoomStateChangedReason2[ZegoRoomStateChangedReason2["ReconnectFailed"] = 5] = "ReconnectFailed";
    ZegoRoomStateChangedReason2[ZegoRoomStateChangedReason2["KickOut"] = 6] = "KickOut";
    ZegoRoomStateChangedReason2[ZegoRoomStateChangedReason2["Logout"] = 7] = "Logout";
    ZegoRoomStateChangedReason2[ZegoRoomStateChangedReason2["LogoutFailed"] = 8] = "LogoutFailed";
  })(ZegoRoomStateChangedReason || (ZegoRoomStateChangedReason = {}));
  var ZegoPublishChannel;
  (function(ZegoPublishChannel2) {
    ZegoPublishChannel2[ZegoPublishChannel2["Main"] = 0] = "Main";
    ZegoPublishChannel2[ZegoPublishChannel2["Aux"] = 1] = "Aux";
    ZegoPublishChannel2[ZegoPublishChannel2["Third"] = 2] = "Third";
    ZegoPublishChannel2[ZegoPublishChannel2["Fourth"] = 3] = "Fourth";
  })(ZegoPublishChannel || (ZegoPublishChannel = {}));
  var ZegoViewMode;
  (function(ZegoViewMode2) {
    ZegoViewMode2[ZegoViewMode2["AspectFit"] = 0] = "AspectFit";
    ZegoViewMode2[ZegoViewMode2["AspectFill"] = 1] = "AspectFill";
    ZegoViewMode2[ZegoViewMode2["ScaleToFill"] = 2] = "ScaleToFill";
  })(ZegoViewMode || (ZegoViewMode = {}));
  var ZegoVideoMirrorMode;
  (function(ZegoVideoMirrorMode2) {
    ZegoVideoMirrorMode2[ZegoVideoMirrorMode2["OnlyPreviewMirror"] = 0] = "OnlyPreviewMirror";
    ZegoVideoMirrorMode2[ZegoVideoMirrorMode2["BothMirror"] = 1] = "BothMirror";
    ZegoVideoMirrorMode2[ZegoVideoMirrorMode2["NoMirror"] = 2] = "NoMirror";
    ZegoVideoMirrorMode2[ZegoVideoMirrorMode2["OnlyPublishMirror"] = 3] = "OnlyPublishMirror";
  })(ZegoVideoMirrorMode || (ZegoVideoMirrorMode = {}));
  var ZegoPublisherState;
  (function(ZegoPublisherState2) {
    ZegoPublisherState2[ZegoPublisherState2["NoPublish"] = 0] = "NoPublish";
    ZegoPublisherState2[ZegoPublisherState2["PublishRequesting"] = 1] = "PublishRequesting";
    ZegoPublisherState2[ZegoPublisherState2["Publishing"] = 2] = "Publishing";
  })(ZegoPublisherState || (ZegoPublisherState = {}));
  var ZegoVideoConfigPreset;
  (function(ZegoVideoConfigPreset2) {
    ZegoVideoConfigPreset2[ZegoVideoConfigPreset2["Preset180P"] = 0] = "Preset180P";
    ZegoVideoConfigPreset2[ZegoVideoConfigPreset2["Preset270P"] = 1] = "Preset270P";
    ZegoVideoConfigPreset2[ZegoVideoConfigPreset2["Preset360P"] = 2] = "Preset360P";
    ZegoVideoConfigPreset2[ZegoVideoConfigPreset2["Preset540P"] = 3] = "Preset540P";
    ZegoVideoConfigPreset2[ZegoVideoConfigPreset2["Preset720P"] = 4] = "Preset720P";
    ZegoVideoConfigPreset2[ZegoVideoConfigPreset2["Preset1080P"] = 5] = "Preset1080P";
  })(ZegoVideoConfigPreset || (ZegoVideoConfigPreset = {}));
  var ZegoStreamQualityLevel;
  (function(ZegoStreamQualityLevel2) {
    ZegoStreamQualityLevel2[ZegoStreamQualityLevel2["Excellent"] = 0] = "Excellent";
    ZegoStreamQualityLevel2[ZegoStreamQualityLevel2["Good"] = 1] = "Good";
    ZegoStreamQualityLevel2[ZegoStreamQualityLevel2["Medium"] = 2] = "Medium";
    ZegoStreamQualityLevel2[ZegoStreamQualityLevel2["Bad"] = 3] = "Bad";
    ZegoStreamQualityLevel2[ZegoStreamQualityLevel2["Die"] = 4] = "Die";
    ZegoStreamQualityLevel2[ZegoStreamQualityLevel2["Unknown"] = 5] = "Unknown";
  })(ZegoStreamQualityLevel || (ZegoStreamQualityLevel = {}));
  var ZegoAudioChannel;
  (function(ZegoAudioChannel2) {
    ZegoAudioChannel2[ZegoAudioChannel2["Unknown"] = 0] = "Unknown";
    ZegoAudioChannel2[ZegoAudioChannel2["Mono"] = 1] = "Mono";
    ZegoAudioChannel2[ZegoAudioChannel2["Stereo"] = 2] = "Stereo";
  })(ZegoAudioChannel || (ZegoAudioChannel = {}));
  var ZegoAudioMixMode;
  (function(ZegoAudioMixMode2) {
    ZegoAudioMixMode2[ZegoAudioMixMode2["Raw"] = 0] = "Raw";
    ZegoAudioMixMode2[ZegoAudioMixMode2["Focused"] = 1] = "Focused";
  })(ZegoAudioMixMode || (ZegoAudioMixMode = {}));
  var ZegoAudioCodecID;
  (function(ZegoAudioCodecID2) {
    ZegoAudioCodecID2[ZegoAudioCodecID2["Default"] = 0] = "Default";
    ZegoAudioCodecID2[ZegoAudioCodecID2["Normal"] = 1] = "Normal";
    ZegoAudioCodecID2[ZegoAudioCodecID2["Normal2"] = 2] = "Normal2";
    ZegoAudioCodecID2[ZegoAudioCodecID2["Normal3"] = 3] = "Normal3";
    ZegoAudioCodecID2[ZegoAudioCodecID2["Low"] = 4] = "Low";
    ZegoAudioCodecID2[ZegoAudioCodecID2["Low2"] = 5] = "Low2";
    ZegoAudioCodecID2[ZegoAudioCodecID2["Low3"] = 6] = "Low3";
  })(ZegoAudioCodecID || (ZegoAudioCodecID = {}));
  var ZegoVideoCodecID;
  (function(ZegoVideoCodecID2) {
    ZegoVideoCodecID2[ZegoVideoCodecID2["Default"] = 0] = "Default";
    ZegoVideoCodecID2[ZegoVideoCodecID2["SVC"] = 1] = "SVC";
    ZegoVideoCodecID2[ZegoVideoCodecID2["VP8"] = 2] = "VP8";
    ZegoVideoCodecID2[ZegoVideoCodecID2["H265"] = 3] = "H265";
    ZegoVideoCodecID2[ZegoVideoCodecID2["H264DualStream"] = 4] = "H264DualStream";
    ZegoVideoCodecID2[ZegoVideoCodecID2["Unknown"] = 100] = "Unknown";
  })(ZegoVideoCodecID || (ZegoVideoCodecID = {}));
  var ZegoOrientation;
  (function(ZegoOrientation2) {
    ZegoOrientation2[ZegoOrientation2["PortraitUp"] = 0] = "PortraitUp";
    ZegoOrientation2[ZegoOrientation2["LandscapeLeft"] = 1] = "LandscapeLeft";
    ZegoOrientation2[ZegoOrientation2["PortraitDown"] = 2] = "PortraitDown";
    ZegoOrientation2[ZegoOrientation2["LandscapeRight"] = 3] = "LandscapeRight";
  })(ZegoOrientation || (ZegoOrientation = {}));
  var ZegoVideoStreamType;
  (function(ZegoVideoStreamType2) {
    ZegoVideoStreamType2[ZegoVideoStreamType2["Default"] = 0] = "Default";
    ZegoVideoStreamType2[ZegoVideoStreamType2["Small"] = 1] = "Small";
    ZegoVideoStreamType2[ZegoVideoStreamType2["Big"] = 2] = "Big";
  })(ZegoVideoStreamType || (ZegoVideoStreamType = {}));
  var ZegoAECMode;
  (function(ZegoAECMode2) {
    ZegoAECMode2[ZegoAECMode2["Aggressive"] = 0] = "Aggressive";
    ZegoAECMode2[ZegoAECMode2["Medium"] = 1] = "Medium";
    ZegoAECMode2[ZegoAECMode2["Soft"] = 2] = "Soft";
    ZegoAECMode2[ZegoAECMode2["AI"] = 3] = "AI";
    ZegoAECMode2[ZegoAECMode2["AIAggressive"] = 4] = "AIAggressive";
    ZegoAECMode2[ZegoAECMode2["AIBalanced"] = 5] = "AIBalanced";
  })(ZegoAECMode || (ZegoAECMode = {}));
  var ZegoANSMode;
  (function(ZegoANSMode2) {
    ZegoANSMode2[ZegoANSMode2["Soft"] = 0] = "Soft";
    ZegoANSMode2[ZegoANSMode2["Medium"] = 1] = "Medium";
    ZegoANSMode2[ZegoANSMode2["Aggressive"] = 2] = "Aggressive";
    ZegoANSMode2[ZegoANSMode2["AI"] = 3] = "AI";
    ZegoANSMode2[ZegoANSMode2["AIBalanced"] = 4] = "AIBalanced";
    ZegoANSMode2[ZegoANSMode2["AILowLatency"] = 5] = "AILowLatency";
    ZegoANSMode2[ZegoANSMode2["AIAggressive"] = 6] = "AIAggressive";
  })(ZegoANSMode || (ZegoANSMode = {}));
  var ZegoTrafficControlProperty;
  (function(ZegoTrafficControlProperty2) {
    ZegoTrafficControlProperty2[ZegoTrafficControlProperty2["Basic"] = 0] = "Basic";
    ZegoTrafficControlProperty2[ZegoTrafficControlProperty2["AdaptiveFPS"] = 1] = "AdaptiveFPS";
    ZegoTrafficControlProperty2[ZegoTrafficControlProperty2["AdaptiveResolution"] = 2] = "AdaptiveResolution";
    ZegoTrafficControlProperty2[ZegoTrafficControlProperty2["AdaptiveAudioBitrate"] = 4] = "AdaptiveAudioBitrate";
  })(ZegoTrafficControlProperty || (ZegoTrafficControlProperty = {}));
  var ZegoTrafficControlMinVideoBitrateMode;
  (function(ZegoTrafficControlMinVideoBitrateMode2) {
    ZegoTrafficControlMinVideoBitrateMode2[ZegoTrafficControlMinVideoBitrateMode2["NoVideo"] = 0] = "NoVideo";
    ZegoTrafficControlMinVideoBitrateMode2[ZegoTrafficControlMinVideoBitrateMode2["UltraLowFPS"] = 1] = "UltraLowFPS";
  })(ZegoTrafficControlMinVideoBitrateMode || (ZegoTrafficControlMinVideoBitrateMode = {}));
  var ZegoPlayerState;
  (function(ZegoPlayerState2) {
    ZegoPlayerState2[ZegoPlayerState2["NoPlay"] = 0] = "NoPlay";
    ZegoPlayerState2[ZegoPlayerState2["PlayRequesting"] = 1] = "PlayRequesting";
    ZegoPlayerState2[ZegoPlayerState2["Playing"] = 2] = "Playing";
  })(ZegoPlayerState || (ZegoPlayerState = {}));
  var ZegoPlayerMediaEvent;
  (function(ZegoPlayerMediaEvent2) {
    ZegoPlayerMediaEvent2[ZegoPlayerMediaEvent2["AudioBreakOccur"] = 0] = "AudioBreakOccur";
    ZegoPlayerMediaEvent2[ZegoPlayerMediaEvent2["AudioBreakResume"] = 1] = "AudioBreakResume";
    ZegoPlayerMediaEvent2[ZegoPlayerMediaEvent2["VideoBreakOccur"] = 2] = "VideoBreakOccur";
    ZegoPlayerMediaEvent2[ZegoPlayerMediaEvent2["VideoBreakResume"] = 3] = "VideoBreakResume";
  })(ZegoPlayerMediaEvent || (ZegoPlayerMediaEvent = {}));
  var ZegoStreamResourceMode;
  (function(ZegoStreamResourceMode2) {
    ZegoStreamResourceMode2[ZegoStreamResourceMode2["Default"] = 0] = "Default";
    ZegoStreamResourceMode2[ZegoStreamResourceMode2["OnlyCDN"] = 1] = "OnlyCDN";
    ZegoStreamResourceMode2[ZegoStreamResourceMode2["OnlyL3"] = 2] = "OnlyL3";
    ZegoStreamResourceMode2[ZegoStreamResourceMode2["OnlyRTC"] = 3] = "OnlyRTC";
    ZegoStreamResourceMode2[ZegoStreamResourceMode2["CDNPlus"] = 4] = "CDNPlus";
    ZegoStreamResourceMode2[ZegoStreamResourceMode2["Custom"] = 5] = "Custom";
  })(ZegoStreamResourceMode || (ZegoStreamResourceMode = {}));
  var ZegoStreamResourceSwitchMode;
  (function(ZegoStreamResourceSwitchMode2) {
    ZegoStreamResourceSwitchMode2[ZegoStreamResourceSwitchMode2["Default"] = 0] = "Default";
    ZegoStreamResourceSwitchMode2[ZegoStreamResourceSwitchMode2["SwitchToRTC"] = 1] = "SwitchToRTC";
    ZegoStreamResourceSwitchMode2[ZegoStreamResourceSwitchMode2["KeepOriginal"] = 2] = "KeepOriginal";
  })(ZegoStreamResourceSwitchMode || (ZegoStreamResourceSwitchMode = {}));
  var ZegoStreamResourceType;
  (function(ZegoStreamResourceType2) {
    ZegoStreamResourceType2[ZegoStreamResourceType2["Default"] = 0] = "Default";
    ZegoStreamResourceType2[ZegoStreamResourceType2["CDN"] = 1] = "CDN";
    ZegoStreamResourceType2[ZegoStreamResourceType2["L3"] = 2] = "L3";
  })(ZegoStreamResourceType || (ZegoStreamResourceType = {}));
  var ZegoUpdateType;
  (function(ZegoUpdateType2) {
    ZegoUpdateType2[ZegoUpdateType2["Add"] = 0] = "Add";
    ZegoUpdateType2[ZegoUpdateType2["Delete"] = 1] = "Delete";
  })(ZegoUpdateType || (ZegoUpdateType = {}));
  var ZegoStreamRelayCDNState;
  (function(ZegoStreamRelayCDNState2) {
    ZegoStreamRelayCDNState2[ZegoStreamRelayCDNState2["NoRelay"] = 0] = "NoRelay";
    ZegoStreamRelayCDNState2[ZegoStreamRelayCDNState2["RelayRequesting"] = 1] = "RelayRequesting";
    ZegoStreamRelayCDNState2[ZegoStreamRelayCDNState2["Relaying"] = 2] = "Relaying";
  })(ZegoStreamRelayCDNState || (ZegoStreamRelayCDNState = {}));
  var ZegoStreamRelayCDNUpdateReason;
  (function(ZegoStreamRelayCDNUpdateReason2) {
    ZegoStreamRelayCDNUpdateReason2[ZegoStreamRelayCDNUpdateReason2["None"] = 0] = "None";
    ZegoStreamRelayCDNUpdateReason2[ZegoStreamRelayCDNUpdateReason2["ServerError"] = 1] = "ServerError";
    ZegoStreamRelayCDNUpdateReason2[ZegoStreamRelayCDNUpdateReason2["HandshakeFailed"] = 2] = "HandshakeFailed";
    ZegoStreamRelayCDNUpdateReason2[ZegoStreamRelayCDNUpdateReason2["AccessPointError"] = 3] = "AccessPointError";
    ZegoStreamRelayCDNUpdateReason2[ZegoStreamRelayCDNUpdateReason2["CreateStreamFailed"] = 4] = "CreateStreamFailed";
    ZegoStreamRelayCDNUpdateReason2[ZegoStreamRelayCDNUpdateReason2["BadName"] = 5] = "BadName";
    ZegoStreamRelayCDNUpdateReason2[ZegoStreamRelayCDNUpdateReason2["CDNServerDisconnected"] = 6] = "CDNServerDisconnected";
    ZegoStreamRelayCDNUpdateReason2[ZegoStreamRelayCDNUpdateReason2["Disconnected"] = 7] = "Disconnected";
    ZegoStreamRelayCDNUpdateReason2[ZegoStreamRelayCDNUpdateReason2["MixStreamAllInputStreamClosed"] = 8] = "MixStreamAllInputStreamClosed";
    ZegoStreamRelayCDNUpdateReason2[ZegoStreamRelayCDNUpdateReason2["MixStreamAllInputStreamNoData"] = 9] = "MixStreamAllInputStreamNoData";
    ZegoStreamRelayCDNUpdateReason2[ZegoStreamRelayCDNUpdateReason2["MixStreamServerInternalError"] = 10] = "MixStreamServerInternalError";
  })(ZegoStreamRelayCDNUpdateReason || (ZegoStreamRelayCDNUpdateReason = {}));
  var ZegoDeviceType;
  (function(ZegoDeviceType2) {
    ZegoDeviceType2[ZegoDeviceType2["Unknown"] = 0] = "Unknown";
    ZegoDeviceType2[ZegoDeviceType2["Camera"] = 1] = "Camera";
    ZegoDeviceType2[ZegoDeviceType2["Microphone"] = 2] = "Microphone";
    ZegoDeviceType2[ZegoDeviceType2["Speaker"] = 3] = "Speaker";
    ZegoDeviceType2[ZegoDeviceType2["AudioDevice"] = 4] = "AudioDevice";
    ZegoDeviceType2[ZegoDeviceType2["AudioSession"] = 5] = "AudioSession";
  })(ZegoDeviceType || (ZegoDeviceType = {}));
  var ZegoDeviceExceptionType;
  (function(ZegoDeviceExceptionType2) {
    ZegoDeviceExceptionType2[ZegoDeviceExceptionType2["Unknown"] = 0] = "Unknown";
    ZegoDeviceExceptionType2[ZegoDeviceExceptionType2["Generic"] = 1] = "Generic";
    ZegoDeviceExceptionType2[ZegoDeviceExceptionType2["InvalidId"] = 2] = "InvalidId";
    ZegoDeviceExceptionType2[ZegoDeviceExceptionType2["PermissionNotGranted"] = 3] = "PermissionNotGranted";
    ZegoDeviceExceptionType2[ZegoDeviceExceptionType2["ZeroCaptureFps"] = 4] = "ZeroCaptureFps";
    ZegoDeviceExceptionType2[ZegoDeviceExceptionType2["DeviceOccupied"] = 5] = "DeviceOccupied";
    ZegoDeviceExceptionType2[ZegoDeviceExceptionType2["DeviceUnplugged"] = 6] = "DeviceUnplugged";
    ZegoDeviceExceptionType2[ZegoDeviceExceptionType2["RebootRequired"] = 7] = "RebootRequired";
    ZegoDeviceExceptionType2[ZegoDeviceExceptionType2["MediaServicesWereLost"] = 8] = "MediaServicesWereLost";
    ZegoDeviceExceptionType2[ZegoDeviceExceptionType2["SiriIsRecording"] = 9] = "SiriIsRecording";
    ZegoDeviceExceptionType2[ZegoDeviceExceptionType2["SoundLevelTooLow"] = 10] = "SoundLevelTooLow";
    ZegoDeviceExceptionType2[ZegoDeviceExceptionType2["MagneticCase"] = 11] = "MagneticCase";
    ZegoDeviceExceptionType2[ZegoDeviceExceptionType2["AudioSessionDeactive"] = 12] = "AudioSessionDeactive";
    ZegoDeviceExceptionType2[ZegoDeviceExceptionType2["AudioSessionCategoryChange"] = 13] = "AudioSessionCategoryChange";
  })(ZegoDeviceExceptionType || (ZegoDeviceExceptionType = {}));
  var ZegoRemoteDeviceState;
  (function(ZegoRemoteDeviceState2) {
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["Open"] = 0] = "Open";
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["GenericError"] = 1] = "GenericError";
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["InvalidID"] = 2] = "InvalidID";
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["NoAuthorization"] = 3] = "NoAuthorization";
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["ZeroFPS"] = 4] = "ZeroFPS";
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["InUseByOther"] = 5] = "InUseByOther";
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["Unplugged"] = 6] = "Unplugged";
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["RebootRequired"] = 7] = "RebootRequired";
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["SystemMediaServicesLost"] = 8] = "SystemMediaServicesLost";
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["Disable"] = 9] = "Disable";
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["Mute"] = 10] = "Mute";
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["Interruption"] = 11] = "Interruption";
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["InBackground"] = 12] = "InBackground";
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["MultiForegroundApp"] = 13] = "MultiForegroundApp";
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["BySystemPressure"] = 14] = "BySystemPressure";
    ZegoRemoteDeviceState2[ZegoRemoteDeviceState2["NotSupport"] = 15] = "NotSupport";
  })(ZegoRemoteDeviceState || (ZegoRemoteDeviceState = {}));
  var ZegoAudioDeviceMode;
  (function(ZegoAudioDeviceMode2) {
    ZegoAudioDeviceMode2[ZegoAudioDeviceMode2["Communication"] = 1] = "Communication";
    ZegoAudioDeviceMode2[ZegoAudioDeviceMode2["General"] = 2] = "General";
    ZegoAudioDeviceMode2[ZegoAudioDeviceMode2["Auto"] = 3] = "Auto";
    ZegoAudioDeviceMode2[ZegoAudioDeviceMode2["Communication2"] = 4] = "Communication2";
    ZegoAudioDeviceMode2[ZegoAudioDeviceMode2["Communication3"] = 5] = "Communication3";
    ZegoAudioDeviceMode2[ZegoAudioDeviceMode2["General2"] = 6] = "General2";
    ZegoAudioDeviceMode2[ZegoAudioDeviceMode2["General3"] = 7] = "General3";
    ZegoAudioDeviceMode2[ZegoAudioDeviceMode2["Communication4"] = 8] = "Communication4";
  })(ZegoAudioDeviceMode || (ZegoAudioDeviceMode = {}));
  var ZegoAudioRoute;
  (function(ZegoAudioRoute2) {
    ZegoAudioRoute2[ZegoAudioRoute2["Speaker"] = 0] = "Speaker";
    ZegoAudioRoute2[ZegoAudioRoute2["Headphone"] = 1] = "Headphone";
    ZegoAudioRoute2[ZegoAudioRoute2["Bluetooth"] = 2] = "Bluetooth";
    ZegoAudioRoute2[ZegoAudioRoute2["Receiver"] = 3] = "Receiver";
    ZegoAudioRoute2[ZegoAudioRoute2["ExternalUSB"] = 4] = "ExternalUSB";
    ZegoAudioRoute2[ZegoAudioRoute2["AirPlay"] = 5] = "AirPlay";
  })(ZegoAudioRoute || (ZegoAudioRoute = {}));
  var ZegoMixerInputContentType;
  (function(ZegoMixerInputContentType2) {
    ZegoMixerInputContentType2[ZegoMixerInputContentType2["Audio"] = 0] = "Audio";
    ZegoMixerInputContentType2[ZegoMixerInputContentType2["Video"] = 1] = "Video";
    ZegoMixerInputContentType2[ZegoMixerInputContentType2["VideoOnly"] = 2] = "VideoOnly";
  })(ZegoMixerInputContentType || (ZegoMixerInputContentType = {}));
  var ZegoAudioConfigPreset;
  (function(ZegoAudioConfigPreset2) {
    ZegoAudioConfigPreset2[ZegoAudioConfigPreset2["BasicQuality"] = 0] = "BasicQuality";
    ZegoAudioConfigPreset2[ZegoAudioConfigPreset2["StandardQuality"] = 1] = "StandardQuality";
    ZegoAudioConfigPreset2[ZegoAudioConfigPreset2["StandardQualityStereo"] = 2] = "StandardQualityStereo";
    ZegoAudioConfigPreset2[ZegoAudioConfigPreset2["HighQuality"] = 3] = "HighQuality";
    ZegoAudioConfigPreset2[ZegoAudioConfigPreset2["HighQualityStereo"] = 4] = "HighQualityStereo";
  })(ZegoAudioConfigPreset || (ZegoAudioConfigPreset = {}));
  var ZegoMediaPlayerState;
  (function(ZegoMediaPlayerState2) {
    ZegoMediaPlayerState2[ZegoMediaPlayerState2["NoPlay"] = 0] = "NoPlay";
    ZegoMediaPlayerState2[ZegoMediaPlayerState2["Playing"] = 1] = "Playing";
    ZegoMediaPlayerState2[ZegoMediaPlayerState2["Pausing"] = 2] = "Pausing";
    ZegoMediaPlayerState2[ZegoMediaPlayerState2["PlayEnded"] = 3] = "PlayEnded";
  })(ZegoMediaPlayerState || (ZegoMediaPlayerState = {}));
  var ZegoMediaPlayerNetworkEvent;
  (function(ZegoMediaPlayerNetworkEvent2) {
    ZegoMediaPlayerNetworkEvent2[ZegoMediaPlayerNetworkEvent2["BufferBegin"] = 0] = "BufferBegin";
    ZegoMediaPlayerNetworkEvent2[ZegoMediaPlayerNetworkEvent2["BufferEnded"] = 1] = "BufferEnded";
  })(ZegoMediaPlayerNetworkEvent || (ZegoMediaPlayerNetworkEvent = {}));
  var ZegoMediaPlayerAudioChannel;
  (function(ZegoMediaPlayerAudioChannel2) {
    ZegoMediaPlayerAudioChannel2[ZegoMediaPlayerAudioChannel2["Left"] = 0] = "Left";
    ZegoMediaPlayerAudioChannel2[ZegoMediaPlayerAudioChannel2["Right"] = 1] = "Right";
    ZegoMediaPlayerAudioChannel2[ZegoMediaPlayerAudioChannel2["All"] = 2] = "All";
  })(ZegoMediaPlayerAudioChannel || (ZegoMediaPlayerAudioChannel = {}));
  var ZegoAudioSampleRate;
  (function(ZegoAudioSampleRate2) {
    ZegoAudioSampleRate2[ZegoAudioSampleRate2["Unknown"] = 0] = "Unknown";
    ZegoAudioSampleRate2[ZegoAudioSampleRate2["SampleRate8K"] = 8e3] = "SampleRate8K";
    ZegoAudioSampleRate2[ZegoAudioSampleRate2["SampleRate16K"] = 16e3] = "SampleRate16K";
    ZegoAudioSampleRate2[ZegoAudioSampleRate2["SampleRate22K"] = 22050] = "SampleRate22K";
    ZegoAudioSampleRate2[ZegoAudioSampleRate2["SampleRate24K"] = 24e3] = "SampleRate24K";
    ZegoAudioSampleRate2[ZegoAudioSampleRate2["SampleRate32K"] = 32e3] = "SampleRate32K";
    ZegoAudioSampleRate2[ZegoAudioSampleRate2["SampleRate44K"] = 44100] = "SampleRate44K";
    ZegoAudioSampleRate2[ZegoAudioSampleRate2["SampleRate48K"] = 48e3] = "SampleRate48K";
  })(ZegoAudioSampleRate || (ZegoAudioSampleRate = {}));
  var ZegoAudioSourceType;
  (function(ZegoAudioSourceType2) {
    ZegoAudioSourceType2[ZegoAudioSourceType2["Default"] = 0] = "Default";
    ZegoAudioSourceType2[ZegoAudioSourceType2["Custom"] = 1] = "Custom";
    ZegoAudioSourceType2[ZegoAudioSourceType2["MediaPlayer"] = 2] = "MediaPlayer";
    ZegoAudioSourceType2[ZegoAudioSourceType2["None"] = 3] = "None";
    ZegoAudioSourceType2[ZegoAudioSourceType2["Microphone"] = 4] = "Microphone";
    ZegoAudioSourceType2[ZegoAudioSourceType2["MainPublishChannel"] = 5] = "MainPublishChannel";
    ZegoAudioSourceType2[ZegoAudioSourceType2["ScreenCapture"] = 6] = "ScreenCapture";
  })(ZegoAudioSourceType || (ZegoAudioSourceType = {}));
  var ZegoDataRecordType;
  (function(ZegoDataRecordType2) {
    ZegoDataRecordType2[ZegoDataRecordType2["Default"] = 0] = "Default";
    ZegoDataRecordType2[ZegoDataRecordType2["OnlyAudio"] = 1] = "OnlyAudio";
    ZegoDataRecordType2[ZegoDataRecordType2["OnlyVideo"] = 2] = "OnlyVideo";
    ZegoDataRecordType2[ZegoDataRecordType2["AudioAndVideo"] = 3] = "AudioAndVideo";
  })(ZegoDataRecordType || (ZegoDataRecordType = {}));
  var ZegoDataRecordState;
  (function(ZegoDataRecordState2) {
    ZegoDataRecordState2[ZegoDataRecordState2["NoRecord"] = 0] = "NoRecord";
    ZegoDataRecordState2[ZegoDataRecordState2["Recording"] = 1] = "Recording";
    ZegoDataRecordState2[ZegoDataRecordState2["Success"] = 2] = "Success";
  })(ZegoDataRecordState || (ZegoDataRecordState = {}));
  var ZegoVideoSourceType;
  (function(ZegoVideoSourceType2) {
    ZegoVideoSourceType2[ZegoVideoSourceType2["None"] = 1] = "None";
    ZegoVideoSourceType2[ZegoVideoSourceType2["Camera"] = 2] = "Camera";
    ZegoVideoSourceType2[ZegoVideoSourceType2["Custom"] = 3] = "Custom";
    ZegoVideoSourceType2[ZegoVideoSourceType2["MainPublishChannel"] = 4] = "MainPublishChannel";
    ZegoVideoSourceType2[ZegoVideoSourceType2["Player"] = 5] = "Player";
    ZegoVideoSourceType2[ZegoVideoSourceType2["ScreenCapture"] = 6] = "ScreenCapture";
    ZegoVideoSourceType2[ZegoVideoSourceType2["SecondaryCamera"] = 14] = "SecondaryCamera";
  })(ZegoVideoSourceType || (ZegoVideoSourceType = {}));
  var ZegoScreenCaptureExceptionType;
  (function(ZegoScreenCaptureExceptionType2) {
    ZegoScreenCaptureExceptionType2[ZegoScreenCaptureExceptionType2["Unknown"] = 0] = "Unknown";
    ZegoScreenCaptureExceptionType2[ZegoScreenCaptureExceptionType2["VideoNotSupported"] = 1] = "VideoNotSupported";
    ZegoScreenCaptureExceptionType2[ZegoScreenCaptureExceptionType2["AudioNotSupported"] = 2] = "AudioNotSupported";
    ZegoScreenCaptureExceptionType2[ZegoScreenCaptureExceptionType2["AudioCreateFailed"] = 3] = "AudioCreateFailed";
    ZegoScreenCaptureExceptionType2[ZegoScreenCaptureExceptionType2["MediaProjectionPermissionDenied"] = 4] = "MediaProjectionPermissionDenied";
    ZegoScreenCaptureExceptionType2[ZegoScreenCaptureExceptionType2["NotStartCapture"] = 5] = "NotStartCapture";
    ZegoScreenCaptureExceptionType2[ZegoScreenCaptureExceptionType2["AlreadyStarted"] = 6] = "AlreadyStarted";
    ZegoScreenCaptureExceptionType2[ZegoScreenCaptureExceptionType2["ForegroundServiceFailed"] = 7] = "ForegroundServiceFailed";
    ZegoScreenCaptureExceptionType2[ZegoScreenCaptureExceptionType2["SourceNotSpecified"] = 8] = "SourceNotSpecified";
    ZegoScreenCaptureExceptionType2[ZegoScreenCaptureExceptionType2["SystemError"] = 9] = "SystemError";
    ZegoScreenCaptureExceptionType2[ZegoScreenCaptureExceptionType2["ExceptionInterrupted"] = 10] = "ExceptionInterrupted";
    ZegoScreenCaptureExceptionType2[ZegoScreenCaptureExceptionType2["AudioDeviceException"] = 11] = "AudioDeviceException";
  })(ZegoScreenCaptureExceptionType || (ZegoScreenCaptureExceptionType = {}));
  var ZegoMultimediaLoadType;
  (function(ZegoMultimediaLoadType2) {
    ZegoMultimediaLoadType2[ZegoMultimediaLoadType2["FilePath"] = 0] = "FilePath";
    ZegoMultimediaLoadType2[ZegoMultimediaLoadType2["Memory"] = 1] = "Memory";
    ZegoMultimediaLoadType2[ZegoMultimediaLoadType2["ResourceID"] = 2] = "ResourceID";
  })(ZegoMultimediaLoadType || (ZegoMultimediaLoadType = {}));
  var ZegoAlphaLayoutType;
  (function(ZegoAlphaLayoutType2) {
    ZegoAlphaLayoutType2[ZegoAlphaLayoutType2["None"] = 0] = "None";
    ZegoAlphaLayoutType2[ZegoAlphaLayoutType2["Left"] = 1] = "Left";
    ZegoAlphaLayoutType2[ZegoAlphaLayoutType2["Right"] = 2] = "Right";
    ZegoAlphaLayoutType2[ZegoAlphaLayoutType2["Bottom"] = 3] = "Bottom";
    ZegoAlphaLayoutType2[ZegoAlphaLayoutType2["RightTop"] = 4] = "RightTop";
  })(ZegoAlphaLayoutType || (ZegoAlphaLayoutType = {}));
  const pluginVersion = "3.23.2";
  const ZegoEvent = requireNativePlugin("globalEvent");
  const ZegoExpressNativeEngineMoudle = requireNativePlugin("zego-ZegoExpressUniAppSDK_ZegoExpressUniAppEngine");
  const Prefix = ZegoExpressNativeEngineMoudle.prefix();
  const audioBase64Events = /* @__PURE__ */ new Set([
    "processCapturedAudioData",
    "processRemoteAudioData",
    "processCapturedAudioDataAfterUsedHeadphoneMonitor",
    "processPlaybackAudioData",
    "alignedAudioAuxData",
    "beforeAudioPrepAudioData"
  ]);
  let engine;
  class ZegoExpressEngineImpl {
    static _callMethod(method, args) {
      return new Promise((resolve, _) => {
        ZegoExpressNativeEngineMoudle.callMethod({ method, args }, (res) => {
          resolve(res);
        });
      });
    }
    static getInstance() {
      if (engine) {
        return engine;
      }
      throw new Error("Get instance failed, Please create engine first");
    }
    static async createEngineWithProfile(profile) {
      if (engine) {
        return engine;
      }
      await ZegoExpressEngineImpl._callMethod("createEngineWithProfile", { profile });
      engine = new ZegoExpressEngineImpl();
      await ZegoExpressEngineImpl._callMethod("setPluginVersion", { version: pluginVersion });
      return engine;
    }
    static async createEngine(appID, appSign, isTestEnv, scenario) {
      if (engine) {
        return engine;
      }
      await ZegoExpressEngineImpl._callMethod("createEngine", { appID, appSign, isTestEnv, scenario });
      engine = new ZegoExpressEngineImpl();
      await ZegoExpressEngineImpl._callMethod("setPluginVersion", { version: pluginVersion });
      return engine;
    }
    static async destroyEngine() {
      engine = void 0;
      ZegoExpressEngineImpl._mediaPlayerMap.forEach((_, key) => {
        ZegoExpressEngineImpl._callMethod("destroyMediaPlayer", { key });
      });
      await ZegoExpressEngineImpl._callMethod("destroyEngine");
      ZegoExpressEngineImpl._listeners.forEach((_, key) => {
        ZegoEvent.removeEventListener(Prefix + key);
      });
      ZegoExpressEngineImpl._listeners.clear();
      ZegoExpressEngineImpl._mediaPlayerMap.clear();
    }
    static setLogConfig(config) {
      return ZegoExpressEngineImpl._callMethod("setLogConfig", { config });
    }
    static getVersion() {
      return ZegoExpressEngineImpl._callMethod("getVersion");
    }
    static setEngineConfig(config) {
      return ZegoExpressEngineImpl._callMethod("setEngineConfig", { config });
    }
    static setRoomMode(mode) {
      return ZegoExpressEngineImpl._callMethod("setRoomMode", { mode });
    }
    on(event, callback) {
      const native_listener = (res) => {
        const { data } = res;
        let callbackData = data;
        if (Array.isArray(data) && data.length > 0 && audioBase64Events.has(event) && typeof data[0] === "string") {
          try {
            callbackData = [...data];
            callbackData[0] = uni.base64ToArrayBuffer(data[0]);
          } catch (_) {
            callbackData = data;
          }
        }
        callback(...callbackData);
      };
      let map = ZegoExpressEngineImpl._listeners.get(event);
      if (map === void 0) {
        map = /* @__PURE__ */ new Map();
        ZegoExpressEngineImpl._listeners.set(event, map);
      }
      map.set(callback, native_listener);
      ZegoEvent.addEventListener(Prefix + event, native_listener);
    }
    off(event, callback) {
      if (callback === void 0) {
        ZegoEvent.removeEventListener(Prefix + event);
        ZegoExpressEngineImpl._listeners.delete(event);
      } else {
        const map = ZegoExpressEngineImpl._listeners.get(event);
        if (map === void 0)
          return;
        ZegoEvent.removeEventListener(Prefix + event, map.get(callback));
        map.delete(callback);
      }
    }
    uploadLog() {
      return ZegoExpressEngineImpl._callMethod("uploadLog");
    }
    callExperimentalAPI(params) {
      return ZegoExpressEngineImpl._callMethod("callExperimentalAPI", { params });
    }
    setDummyCaptureImagePath(filePath, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("setDummyCaptureImagePath", { filePath, channel });
    }
    setVideoSource(source, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("setVideoSource", { source, channel });
    }
    setAudioSource(source, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("setAudioSource", { source, channel });
    }
    loginRoom(roomID, user, config) {
      return ZegoExpressEngineImpl._callMethod("loginRoom", { roomID, user, config });
    }
    logoutRoom(roomID) {
      return ZegoExpressEngineImpl._callMethod("logoutRoom", { roomID });
    }
    loginMultiRoom(roomID, config) {
      return ZegoExpressEngineImpl._callMethod("loginMultiRoom", { roomID, config });
    }
    switchRoom(fromRoomID, toRoomID, config) {
      return ZegoExpressEngineImpl._callMethod("switchRoom", { fromRoomID, toRoomID, config });
    }
    renewToken(roomID, token) {
      return ZegoExpressEngineImpl._callMethod("renewToken", { roomID, token });
    }
    setRoomExtraInfo(roomID, key, value) {
      return ZegoExpressEngineImpl._callMethod("setRoomExtraInfo", { roomID, key, value });
    }
    startPublishingStream(streamID, channel = ZegoPublishChannel.Main, config) {
      return ZegoExpressEngineImpl._callMethod("startPublishingStream", { streamID, channel, config });
    }
    stopPublishingStream(channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("stopPublishingStream", { channel });
    }
    startPreview(channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("startPreview", { channel });
    }
    setStreamExtraInfo(extraInfo, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("setStreamExtraInfo", { extraInfo, channel });
    }
    stopPreview(channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("stopPreview", { channel });
    }
    setVideoConfig(config, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("setVideoConfig", { config, channel });
    }
    getVideoConfig(channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("getVideoConfig", { channel });
    }
    setVideoMirrorMode(mode, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("setVideoMirrorMode", { mode, channel });
    }
    setAppOrientation(orientation, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("setAppOrientation", { orientation, channel });
    }
    setAudioConfig(config, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("setAudioConfig", { config, channel });
    }
    getAudioConfig(channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("getAudioConfig", { channel });
    }
    setPublishStreamEncryptionKey(key, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("setPublishStreamEncryptionKey", { key, channel });
    }
    takePublishStreamSnapshot(channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("takePublishStreamSnapshot", { channel });
    }
    mutePublishStreamAudio(mute, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("mutePublishStreamAudio", { mute, channel });
    }
    mutePublishStreamVideo(mute, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("mutePublishStreamVideo", { mute, channel });
    }
    enableTrafficControl(enable, property, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("enableTrafficControl", { enable, property, channel });
    }
    setMinVideoBitrateForTrafficControl(bitrate, mode, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("setMinVideoBitrateForTrafficControl", { bitrate, mode, channel });
    }
    setCaptureVolume(volume) {
      return ZegoExpressEngineImpl._callMethod("setCaptureVolume", { volume });
    }
    addPublishCdnUrl(streamID, targetURL) {
      return ZegoExpressEngineImpl._callMethod("addPublishCdnUrl", { streamID, targetURL });
    }
    removePublishCdnUrl(streamID, targetURL) {
      return ZegoExpressEngineImpl._callMethod("removePublishCdnUrl", { targetURL, streamID });
    }
    enablePublishDirectToCDN(enable, config, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("enablePublishDirectToCDN", { enable, config, channel });
    }
    setPublishWatermark(watermark, isPreviewVisible, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("setPublishWatermark", { watermark, isPreviewVisible, channel });
    }
    sendSEI(data, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("sendSEI", { data, channel });
    }
    enableHardwareEncoder(enable) {
      return ZegoExpressEngineImpl._callMethod("enableHardwareEncoder", { enable });
    }
    startPlayingStream(streamID, config) {
      return ZegoExpressEngineImpl._callMethod("startPlayingStream", { streamID, config });
    }
    stopPlayingStream(streamID) {
      return ZegoExpressEngineImpl._callMethod("stopPlayingStream", { streamID });
    }
    setPlayStreamDecryptionKey(key, streamID) {
      return ZegoExpressEngineImpl._callMethod("setPlayStreamDecryptionKey", { key, streamID });
    }
    takePlayStreamSnapshot(streamID) {
      return ZegoExpressEngineImpl._callMethod("takePlayStreamSnapshot", { streamID });
    }
    setPlayVolume(streamID, volume) {
      return ZegoExpressEngineImpl._callMethod("setPlayVolume", { streamID, volume });
    }
    setAllPlayStreamVolume(volume) {
      return ZegoExpressEngineImpl._callMethod("setAllPlayStreamVolume", { volume });
    }
    setPlayStreamVideoType(streamID, streamType) {
      return ZegoExpressEngineImpl._callMethod("setPlayStreamVideoType", { streamID, streamType });
    }
    setPlayStreamBufferIntervalRange(streamID, minBufferInterval, maxBufferInterval) {
      return ZegoExpressEngineImpl._callMethod("setPlayStreamBufferIntervalRange", { streamID, minBufferInterval, maxBufferInterval });
    }
    setPlayStreamFocusOn(streamID) {
      return ZegoExpressEngineImpl._callMethod("setPlayStreamFocusOn", { streamID });
    }
    mutePlayStreamAudio(streamID, mute) {
      return ZegoExpressEngineImpl._callMethod("mutePlayStreamAudio", { streamID, mute });
    }
    mutePlayStreamVideo(streamID, mute) {
      return ZegoExpressEngineImpl._callMethod("mutePlayStreamVideo", { streamID, mute });
    }
    muteAllPlayStreamAudio(mute) {
      return ZegoExpressEngineImpl._callMethod("muteAllPlayStreamAudio", { mute });
    }
    muteAllPlayStreamVideo(mute) {
      return ZegoExpressEngineImpl._callMethod("muteAllPlayStreamVideo", { mute });
    }
    enableHardwareDecoder(enable) {
      return ZegoExpressEngineImpl._callMethod("enableHardwareDecoder", { enable });
    }
    enableCheckPoc(enable) {
      return ZegoExpressEngineImpl._callMethod("enableCheckPoc", { enable });
    }
    startMixerTask(task) {
      return ZegoExpressEngineImpl._callMethod("startMixerTask", { task });
    }
    stopMixerTask(task) {
      return ZegoExpressEngineImpl._callMethod("stopMixerTask", { task });
    }
    startAutoMixerTask(task) {
      return ZegoExpressEngineImpl._callMethod("startAutoMixerTask", { task });
    }
    stopAutoMixerTask(task) {
      return ZegoExpressEngineImpl._callMethod("stopAutoMixerTask", { task });
    }
    muteMicrophone(mute) {
      return ZegoExpressEngineImpl._callMethod("muteMicrophone", { mute });
    }
    isMicrophoneMuted() {
      return ZegoExpressEngineImpl._callMethod("isMicrophoneMuted");
    }
    muteSpeaker(mute) {
      return ZegoExpressEngineImpl._callMethod("muteSpeaker", { mute });
    }
    isSpeakerMuted() {
      return ZegoExpressEngineImpl._callMethod("isSpeakerMuted");
    }
    setAudioDeviceMode(deviceMode) {
      return ZegoExpressEngineImpl._callMethod("setAudioDeviceMode", { deviceMode });
    }
    enableAudioCaptureDevice(enable) {
      return ZegoExpressEngineImpl._callMethod("enableAudioCaptureDevice", { enable });
    }
    getAudioRouteType() {
      return ZegoExpressEngineImpl._callMethod("getAudioRouteType");
    }
    setAudioRouteToSpeaker(defaultToSpeaker) {
      return ZegoExpressEngineImpl._callMethod("setAudioRouteToSpeaker", { defaultToSpeaker });
    }
    enableCamera(enable, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("enableCamera", { enable, channel });
    }
    useFrontCamera(enable, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("useFrontCamera", { enable, channel });
    }
    setCameraZoomFactor(factor, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("setCameraZoomFactor", { factor, channel });
    }
    getCameraMaxZoomFactor(channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("getCameraMaxZoomFactor", { channel });
    }
    startSoundLevelMonitor(config) {
      return ZegoExpressEngineImpl._callMethod("startSoundLevelMonitor", { config });
    }
    stopSoundLevelMonitor() {
      return ZegoExpressEngineImpl._callMethod("stopSoundLevelMonitor");
    }
    startAudioSpectrumMonitor(millisecond) {
      return ZegoExpressEngineImpl._callMethod("startAudioSpectrumMonitor", { millisecond });
    }
    stopAudioSpectrumMonitor() {
      return ZegoExpressEngineImpl._callMethod("stopAudioSpectrumMonitor");
    }
    enableHeadphoneMonitor(enable) {
      return ZegoExpressEngineImpl._callMethod("enableHeadphoneMonitor", { enable });
    }
    setHeadphoneMonitorVolume(volume) {
      return ZegoExpressEngineImpl._callMethod("setHeadphoneMonitorVolume", { volume });
    }
    enableAEC(enable) {
      return ZegoExpressEngineImpl._callMethod("enableAEC", { enable });
    }
    enableHeadphoneAEC(enable) {
      return ZegoExpressEngineImpl._callMethod("enableHeadphoneAEC", { enable });
    }
    setAECMode(mode) {
      return ZegoExpressEngineImpl._callMethod("setAECMode", { mode });
    }
    enableAGC(enable) {
      return ZegoExpressEngineImpl._callMethod("enableAGC", { enable });
    }
    enableANS(enable) {
      return ZegoExpressEngineImpl._callMethod("enableANS", { enable });
    }
    enableTransientANS(enable) {
      return ZegoExpressEngineImpl._callMethod("enableTransientANS", { enable });
    }
    setANSMode(mode) {
      return ZegoExpressEngineImpl._callMethod("setANSMode", { mode });
    }
    startEffectsEnv() {
      return ZegoExpressEngineImpl._callMethod("startEffectsEnv");
    }
    stopEffectsEnv() {
      return ZegoExpressEngineImpl._callMethod("stopEffectsEnv");
    }
    enableEffectsBeauty(enable) {
      return ZegoExpressEngineImpl._callMethod("enableEffectsBeauty", { enable });
    }
    setEffectsBeautyParam(param) {
      return ZegoExpressEngineImpl._callMethod("setEffectsBeautyParam", { param });
    }
    setAudioEqualizerGain(bandGain, bandIndex) {
      return ZegoExpressEngineImpl._callMethod("setAudioEqualizerGain", { bandGain, bandIndex });
    }
    setVoiceChangerParam(param, audioChannel) {
      return ZegoExpressEngineImpl._callMethod("setVoiceChangerParam", { param, audioChannel });
    }
    enableVirtualStereo(enable, angle) {
      return ZegoExpressEngineImpl._callMethod("enableVirtualStereo", { enable, angle });
    }
    sendBroadcastMessage(roomID, message) {
      return ZegoExpressEngineImpl._callMethod("sendBroadcastMessage", { roomID, message });
    }
    sendBarrageMessage(roomID, message) {
      return ZegoExpressEngineImpl._callMethod("sendBarrageMessage", { roomID, message });
    }
    sendCustomCommand(roomID, command, toUserList) {
      return ZegoExpressEngineImpl._callMethod("sendCustomCommand", { roomID, command, toUserList });
    }
    enableTorch(enable, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("enableTorch", { enable, channel });
    }
    async createMediaPlayer() {
      const { playerID } = await ZegoExpressEngineImpl._callMethod("createMediaPlayer");
      if (playerID >= 0) {
        const mediaPlayer = new ZegoMediaPlayerImpl(playerID);
        ZegoExpressEngineImpl._mediaPlayerMap.set(playerID, mediaPlayer);
        return mediaPlayer;
      }
      return void 0;
    }
    async destroyMediaPlayer(mediaPlayer) {
      const index = mediaPlayer.getIndex();
      if (index >= 0) {
        await ZegoExpressEngineImpl._callMethod("destroyMediaPlayer", { index });
        ZegoExpressEngineImpl._mediaPlayerMap.delete(index);
        mediaPlayer.off("mediaPlayerStateUpdate");
        mediaPlayer.off("mediaPlayerNetworkEvent");
        mediaPlayer.off("mediaPlayerPlayingProgress");
      }
      return;
    }
    startRecordingCapturedData(config, channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("startRecordingCapturedData", { config, channel });
    }
    stopRecordingCapturedData(channel = ZegoPublishChannel.Main) {
      return ZegoExpressEngineImpl._callMethod("stopRecordingCapturedData", { channel });
    }
    enableCustomAudioCaptureProcessing(enable, config) {
      return ZegoExpressEngineImpl._callMethod("enableCustomAudioCaptureProcessing", { enable, config });
    }
    enableCustomAudioCaptureProcessingAfterHeadphoneMonitor(enable, config) {
      return ZegoExpressEngineImpl._callMethod("enableCustomAudioCaptureProcessingAfterHeadphoneMonitor", { enable, config });
    }
    enableAlignedAudioAuxData(enable, param) {
      return ZegoExpressEngineImpl._callMethod("enableAlignedAudioAuxData", { enable, config: param });
    }
    enableBeforeAudioPrepAudioData(enable, param) {
      return ZegoExpressEngineImpl._callMethod("enableBeforeAudioPrepAudioData", { enable, config: param });
    }
    enableCustomAudioRemoteProcessing(enable, config) {
      return ZegoExpressEngineImpl._callMethod("enableCustomAudioRemoteProcessing", { enable, config });
    }
    enableCustomAudioPlaybackProcessing(enable, config) {
      return ZegoExpressEngineImpl._callMethod("enableCustomAudioPlaybackProcessing", { enable, config });
    }
    startScreenCaptureInApp(config) {
      return ZegoExpressEngineImpl._callMethod("startScreenCaptureInApp", { config });
    }
    startScreenCapture(config) {
      return ZegoExpressEngineImpl._callMethod("startScreenCapture", { config });
    }
    updateScreenCaptureConfig(config) {
      return ZegoExpressEngineImpl._callMethod("updateScreenCaptureConfig", { config });
    }
    stopScreenCapture() {
      return ZegoExpressEngineImpl._callMethod("stopScreenCapture");
    }
  }
  ZegoExpressEngineImpl._listeners = /* @__PURE__ */ new Map();
  ZegoExpressEngineImpl._mediaPlayerMap = /* @__PURE__ */ new Map();
  class ZegoMediaPlayerImpl {
    constructor(index) {
      this._index = index;
    }
    _callMethod(method, args) {
      return new Promise((resolve, _) => {
        ZegoExpressNativeEngineMoudle.callMethod({ method, args: { playerID: this._index, ...args } }, (res) => {
          resolve(res);
        });
      });
    }
    on(event, callback) {
      const native_listener = (res) => {
        const { data, idx } = res;
        if (idx >= 0) {
          const mediaPlayer = ZegoExpressEngineImpl._mediaPlayerMap.get(idx);
          callback(mediaPlayer, ...data);
        }
      };
      let map = ZegoExpressEngineImpl._listeners.get(event);
      if (map === void 0) {
        map = /* @__PURE__ */ new Map();
        ZegoExpressEngineImpl._listeners.set(event, map);
      }
      map.set(callback, native_listener);
      ZegoEvent.addEventListener(Prefix + event, native_listener);
      ZegoExpressEngineImpl._listeners.set(event, map);
    }
    off(event, callback) {
      if (callback === void 0) {
        ZegoEvent.removeEventListener(Prefix + event);
        ZegoExpressEngineImpl._listeners.delete(event);
      } else {
        const map = ZegoExpressEngineImpl._listeners.get(event);
        if (map === void 0) {
          return;
        }
        ZegoEvent.removeEventListener(Prefix + event, map.get(callback));
        map.delete(callback);
      }
    }
    loadResource(path) {
      return this._callMethod("mediaPlayerLoadResource", { path });
    }
    loadResourceWithConfig(config) {
      return this._callMethod("mediaPlayerLoadResourceWithConfig", { config });
    }
    start() {
      return this._callMethod("mediaPlayerStart");
    }
    stop() {
      return this._callMethod("mediaPlayerStop");
    }
    pause() {
      return this._callMethod("mediaPlayerPause");
    }
    resume() {
      return this._callMethod("mediaPlayerResume");
    }
    setPlayerView(playerID) {
      return this._callMethod("mediaPlayerSetPlayerView", { playerID });
    }
    seekTo(millisecond) {
      return this._callMethod("mediaPlayerSeekTo", { millisecond });
    }
    enableRepeat(enable) {
      return this._callMethod("mediaPlayerEnableRepeat", { enable });
    }
    enableAux(enable) {
      return this._callMethod("mediaPlayerEnableAux", { enable });
    }
    setPlaySpeed(speed) {
      return this._callMethod("mediaPlayerSetPlaySpeed", { speed });
    }
    muteLocal(mute) {
      return this._callMethod("mediaPlayerMuteLocal", { mute });
    }
    setVolume(volume) {
      return this._callMethod("mediaPlayerSetVolume", { volume });
    }
    setPlayVolume(volume) {
      return this._callMethod("mediaPlayerSetPlayVolume", { volume });
    }
    setPublishVolume(volume) {
      return this._callMethod("mediaPlayerSetPublishVolume", { volume });
    }
    setProgressInterval(millisecond) {
      return this._callMethod("mediaPlayerSetProgressInterval", { millisecond });
    }
    setAudioTrackIndex(index) {
      return this._callMethod("mediaPlayerSetAudioTrackIndex", { index });
    }
    setVoiceChangerParam(param, audioChannel) {
      return this._callMethod("mediaPlayerSetVoiceChangerParam", { param, audioChannel });
    }
    takeSnapshot() {
      return this._callMethod("mediaPlayerTakeSnapshot");
    }
    setNetworkResourceMaxCache(time, size) {
      return this._callMethod("mediaPlayerSetNetworkResourceMaxCache", { time, size });
    }
    setNetworkBufferThreshold(threshold) {
      return this._callMethod("mediaPlayerSetNetworkBufferThreshold", { threshold });
    }
    enableAccurateSeek(enable, config) {
      return this._callMethod("mediaPlayerEnableAccurateSeek", { enable, config });
    }
    getNetworkResourceCache() {
      return this._callMethod("mediaPlayerGetNetworkResourceCache");
    }
    getPlayVolume() {
      return this._callMethod("mediaPlayerGetPlayVolume");
    }
    getPublishVolume() {
      return this._callMethod("mediaPlayerGetPublishVolume");
    }
    getTotalDuration() {
      return this._callMethod("mediaPlayerGetTotalDuration");
    }
    getCurrentProgress() {
      return this._callMethod("mediaPlayerGetCurrentProgress");
    }
    getAudioTrackCount() {
      return this._callMethod("mediaPlayerGetAudioTrackCount");
    }
    getCurrentState() {
      return this._callMethod("mediaPlayerGetCurrentState");
    }
    clearView() {
      return this._callMethod("mediaPlayerClearView");
    }
    getIndex() {
      return this._index;
    }
  }
  let ZegoExpressEngine$2 = class ZegoExpressEngine {
    /**
     * Engine singleton instance
     */
    static instance() {
      return ZegoExpressEngineImpl.getInstance();
    }
    /**
     * 创建 ZegoExpressEngine 单例对象并初始化 SDK。
     *
     * 支持版本：2.14.0 及以上。
     * 详情描述：创建 ZegoExpressEngine 单例对象并初始化 SDK。
     * 调用时机：SDK 其他实例方法调用之前。
     * 使用限制：无。
     * 注意事项：SDK 只支持创建一个实例，如需重复调用 [createEngine] ，则需在第二次调用 [createEngine] 前先调用 [destroyEngine] 函数销毁引擎，否则再次调用此函数返回的都是上次创建的对象。
     *
     * @param profile 用来创建引擎的基础配置信息。
     * @return 引擎单例对象。
     */
    static createEngineWithProfile(profile) {
      return ZegoExpressEngineImpl.createEngineWithProfile(profile);
    }
    /**
     * 销毁 ZegoExpressEngine 单例对象并反初始化 SDK。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：销毁 ZegoExpressEngine 单例对象并反初始化 SDK。
     * 调用时机：当不再使用 SDK 时，可以通过本接口释放 SDK 使用的资源。
     * 使用限制：无。
     * 注意事项：使用 [createEngine] 创建单例后，如果单例对象未被创建或已被销毁，调用此函数时，不会收到相关回调。
     */
    static destroyEngine() {
      return ZegoExpressEngineImpl.destroyEngine();
    }
    /**
     * 设置引擎进阶配置。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：用于开启进阶功能。
     * 调用时机：不同的配置有不同的调用时机要求，详情可咨询 ZEGO 技术支持。
     * 使用限制：无。
     *
     * @param config 引擎进阶配置
     */
    static setEngineConfig(config) {
      return ZegoExpressEngineImpl.setEngineConfig(config);
    }
    /**
     * 设置房间模式。
     *
     * 支持版本：2.9.0 及以上。
     * 详情描述：开发者需要使用多房间功能时，需要调用此函数来完成配置。
     * 调用时机：必须在调用 [createEngine] 之前设置才生效，否则会失败。
     * 使用限制：如果需要使用多房间功能，请与即构技术支持联系配置服务端支持。
     * 注意事项：无。
     *
     * @param mode 房间模式。详情描述：用于设置房间模式。业务场景：当需要同时进入多个房间进行推拉流时，可以通过本接口开启多房间模式。是否必填：是。默认值：ZEGO_ROOM_MODE_SINGLE_ROOM。
     */
    static setRoomMode(mode) {
      return ZegoExpressEngineImpl.setRoomMode(mode);
    }
    /**
     * 获取 SDK 版本号。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：在 SDK 在运行过程中若遇到异常，可将问题、日志等信息提交 ZEGO 技术人员定位与排障。开发者也可通过该 API 收集当前 SDK 版本信息，便于 App 运营统计以及关联问题。
     * 调用时机：任意时刻。
     * 使用限制：无。
     * 注意事项：无。
     *
     * @return SDK 版本号。
     */
    static getVersion() {
      return ZegoExpressEngineImpl.getVersion();
    }
    /**
     * 上传日志到 ZEGO 服务器。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：默认情况下，SDK 会在 App 默认目录创建日志文件并打印，每个日志文件默认最大 5MB，三个日志文件循环覆盖写入。当调用此函数时 SDK 会自动将日志文件打包并上传到 ZEGO 服务器。
     * 业务场景：开发者可在 App 提供业务上的“反馈”渠道，当用户反馈的问题属于 ZEGO SDK 时，可调用此函数将 SDK 的本地日志信息上传，并联系 ZEGO 技术支持协助定位用户问题。
     * 调用时机：在 [createEngine] 后。
     * 使用限制：限频每分钟1次。
     * 注意事项：1.在调用本接口上传日志后，如果过快的调用 [destroyEngine] 或 退出 App，则可能存在失败的情况。建议等待几秒，等收到上传成功回调后，再调用 [destroyEngine] 或 退出 App。2.如果希望在 [createEngine] 之前调用，请调用 [submitLog] 接口。
     */
    uploadLog() {
      return ZegoExpressEngineImpl.getInstance().uploadLog();
    }
    /**
     * 调用实验性 API。
     *
     * 支持版本：2.7.0 及以上。
     * 详情描述：ZEGO 通过此 API 提供 RTC 业务中的部分技术预览或特别定制功能，需要获取功能的使用或详情其详情可咨询 ZEGO 技术支持。
     * 调用时机：在 [createEngine] 后。
     *
     * @param params 传入的参数，格式为 JSON 字符串，具体可咨询 ZEGO 技术支持。
     * @return 返回的参数，格式为 JSON 字符串，具体可咨询 ZEGO 技术支持。
     */
    callExperimentalAPI(params) {
      return ZegoExpressEngineImpl.getInstance().callExperimentalAPI(params);
    }
    /**
     * 注册事件监听
     *
     * @param event 事件类型。
     * @param callback 事件回调。
     */
    on(event, callback) {
      return ZegoExpressEngineImpl.getInstance().on(event, callback);
    }
    /**
     * 注销事件监听
     *
     * @param event 事件类型。
     * @param callback 事件回调。
     */
    off(event, callback) {
      return ZegoExpressEngineImpl.getInstance().off(event, callback);
    }
    /**
     * 使用带配置进阶属性的方式登录房间，通过回调参数返回登录结果，推拉流前必须登录房间。
     *
     * 支持版本：2.18.0 及以上。
     * 详情描述：如果房间不存在，[loginRoom] 会创建并登录房间。SDK 用"房间"概念来组织用户，用户必须首先登录某个房间，才能进行一系列关键操作，比如推流 [startPublishingStream]、拉流[startPlayingStream]、收发广播消息 [sendBroadcastMessage] 等。为了防止 App 被恶意用户模拟登录，可以在登录房间之前加上鉴权验证，即 [config] 参数传入的 ZegoRoomConfig 对象中的 [token] 参数。
     * 业务场景：在同一个房间内用户可以进行直播、音视频通话等。
     * 调用时机：在 [createEngine] 初始化 SDK 之后调用该函数。
     * 使用限制：同一房间登录接口的调用频率 (QPS) 有一定限制，详情查阅 https://doc-zh.zego.im/real-time-video-android-java/best-practice/restrictions 或联系 ZEGO 技术支持。
     * 注意事项：
     *   1. 使用不同 appID 的 App 不能互通。
     *   2. SDK 支持拉相同 appID 下非同一个房间的流，即跨房间拉流。由于 SDK 的房间信令的相关回调通知是以相同房间为单位，当开发者想要跨房间拉流时，开发者需自行维护相关的消息及信令通知。
     *   3. 强烈建议 userID 与业务 APP 的用户 ID 一一对应，即一个 userID 与一个真实用户是固定且唯一的，而不应该是以随机的 userID 的方式传给 SDK 的方式。因为唯一且固定的 userID 可以让 ZEGO 技术人员快速定位线上问题。
     *   4. 首次因网络原因登录失败或者房间断开连接之后，SDK 重连默认时间为 20min。
     * 隐私保护申明：请勿在此接口填写用户敏感信息，包括但不限于手机号、身份证号、护照编号、真实姓名等。
     * 相关回调：
     *   1. 当用户开始登录房间、登录房间成功或登录房间失败后，将会触发 [onRoomStateChanged] (2.18.0 之前版本不支持，请使用 [onRoomStateUpdate]) 回调通知开发者当前用户连接房间的状态。
     *   2. 登录同一个房间的不同用户可以得到以相同房间为单位的房间信令通知（例如：[onRoomUserUpdate], [onRoomStreamUpdate] 等），一个房间内的用户收不到另一个房间房间信令的通知。
     *   3. 如果由于网络质量原因导致网络临时中断，SDK 内部会自动进行重连。可通过监听 [onRoomStateChanged] (2.18.0 之前版本不支持，请使用 [onRoomStateUpdate]) 回调获取本端当前房间连接状态的变化情况，同时同房间其他用户会接收到 [onRoomUserUpdate] 回调通知。详情请参考 https://doc-zh.zego.im/faq/reconnect
     *   4. 一个房间发的消息（例如 [setStreamExtraInfo], [sendBroadcastMessage], [sendBarrageMessage], [sendCustomCommand] 等）在别的房间无法收到（例如 [onRoomStreamExtraInfoUpdate], [onIMRecvBroadcastMessage], [onIMRecvBarrageMessage], [onIMRecvCustomCommand] 等），目前 ZegoExpressEngine 未提供跨房间消息的能力。开发者可以集成 IM 的 SDK 来实现。
     * 相关接口：
     *   1. 可调用 [logoutRoom] 退出登录，如果没有退出登录而重复调用登录接口(roomID 和 user 保持相同的情况下)，控制台会报错，打印错误码 1002001。
     *   2. 如果需要登录多个房间，请在创建引擎前通过 [ZegoRoomMode] 选择多房间模式，然后调用 [loginRoom] 接口登录多房间。
     *   3. 调用 [destroyEngine] 也会使用户自动退出登录。
     *
     * @param roomID 房间 ID，不得为空，最大长度小于 128 字节的字符串。
     *   注意事项：
     *   1.房间 ID 由您自己定义。
     *   2. 仅支持数字，英文字符 和 '~', '!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '_', '+', '=', '-', '`', ';', '’', ',', '.', '<', '>', '\'。
     *   3. 如果需要与 Web SDK 互通，请不要使用 '%'。
     * @param user 用户对象实例，配置用户 ID、用户名。 注意事项：注意用户 ID 需要在相同的 appID 下全局唯一，否则会出现后登录的用户踢掉先登录的用户的情况。
     * @param config 房间进阶配置。
     * @return 本次登录房间结果
     */
    loginRoom(roomID, user, config) {
      return ZegoExpressEngineImpl.getInstance().loginRoom(roomID, user, config);
    }
    /**
     * 退出指定房间 ID 的房间，并带有回调。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：该接口会退出房间名为 roomID 的房间。
     * 业务场景：在同一个房间内用户可以进行直播、音视频通话等。
     * 调用时机：登录房间成功后，若不再使用房间功能，用户可以调用函数 [logoutRoom]。
     * 使用限制：无。
     * 注意事项：1. 退出房间会停止该用户的所有推拉流，引擎会停止，SDK 内部会主动停止本地预览。如果切换房间想保留预览能力，请使用 [switchRoom] 函数。2. 若用户登出房间，但传入 roomID 与已登录房间名不同，SDK 会返回失败。
     * 相关回调：调用此函数后会收到 [onRoomStateChanged] (2.18.0 之前版本不支持，请使用 [onRoomStateUpdate]) 回调通知成功退出房间，同时同房间其他用户会接收到 [onRoomUserUpdate] 回调通知（开启 isUserStatusNotify 配置的前提下）。
     * 相关接口：用户可以调用 [loginRoom]、[switchRoom] 函数登录或更换房间。
     *
     * @param roomID 房间 ID，最大长度为 128 字节的字符串。
     *   注意事项：
     *   1. 仅支持数字，英文字符 和 '~', '!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '_', '+', '=', '-', '`', ';', '’', ',', '.', '<', '>', '\'。
     *   2. 如果需要与 Web SDK 互通，请不要使用 '%'。
     * @return 本次登出房间结果
     */
    logoutRoom(roomID) {
      return ZegoExpressEngineImpl.getInstance().logoutRoom(roomID);
    }
    /**
     * 使用配置进阶属性的方式切换房间。
     *
     * 支持版本：1.15.0 及以上。
     * 详情描述：使用此函数可以让用户快速从一个房间切换到另外一个房间。
     * 业务场景：若需要快速切换到下一个房间，可调用此函数。
     * 调用时机：登录房间成功后。
     * 使用限制：无。
     * 注意事项：
     *   1. 当调用此函数后，当前正在推或拉的所有流都将会停止（但本地预览不会停止）。
     *   2. 为了防止 App 被恶意用户模拟登录，可以在切换房间之前加上鉴权验证，即 [config] 参数传入的 ZegoRoomConfig 对象中的 [token] 参数。此参数配置作用于即将切换过去的房间。
     *   3. 3.5.0 版本开始支持多房间模式（使用函数 [setRoomMode] 设置 ZegoRoomMode 为 ZEGO_ROOM_MODE_MULTI_ROOM）。
     *   4. 若登录房间 [loginRoom] 时传入了 Token 进行登录，则调用 [switchroom] 切换房间时，必须使用带有 config 参数的 [switchroom] 接口切换房间，并传入对应 Token 值。
     * 隐私保护申明：请勿在此接口填写用户敏感信息，包括但不限于手机号、身份证号、护照编号、真实姓名等。
     * 相关回调：当用户调用 [switchRoom] 函数时，将会触发 [onRoomStateChanged] (2.18.0 之前版本不支持，请使用 [onRoomStateUpdate]) 回调通知开发者当前用户连接房间的状态。
     * 相关接口：用户可以调用 [logoutRoom] 函数退出房间。
     *
     * @param fromRoomID 当前处于的房间 ID。
     * @param toRoomID 需要登录的下一个房间 ID。
     * @param config 房间进阶配置。
     */
    switchRoom(fromRoomID, toRoomID, config) {
      return ZegoExpressEngineImpl.getInstance().switchRoom(fromRoomID, toRoomID, config);
    }
    /**
     * 更新 token 鉴权信息。
     *
     * 支持版本：2.8.0 及以上。
     * 详情描述：当开发者收到 [onRoomTokenWillExpire] 之后，可使用此 API 更新 token 鉴权信息，保障后续 RTC 功能正常。
     * 业务场景：Token 将要过期时使用。
     * 调用时机：收到 [onRoomTokenWillExpire] 之后。
     * 使用限制：无。
     * 注意事项：Token 中包含用户的房间权限、推流权限、有效时间等重要信息，详情请参考 /real-time-video-android-java/communication/using-token-authentication 。
     *
     * @param roomID 房间 ID。
     * @param token 需要更新的 token。
     */
    renewToken(roomID, token) {
      return ZegoExpressEngineImpl.getInstance().renewToken(roomID, token);
    }
    /**
     * 设置房间附加消息。
     *
     * 支持版本：1.13.0 及以上。
     * 详情描述：用户调用此函数设置房间的附加消息。
     * 业务场景：可以设置一些房间相关的业务属性，比如是否有人在上麦。
     * 调用时机：登录房间成功后。
     * 使用限制：关于此函数的使用限制，请参考 https://doc-zh.zego.im/real-time-video-android-java/best-practice/restrictions 或联系 ZEGO 技术支持。
     * 注意事项：key、value 的限制，请参考“使用限制”。新设置的 value 会覆盖旧的设置。
     * 相关回调：相同房间内的其他用户会通过 [onRoomExtraInfoUpdate] 回调函数获得通知。
     * 相关接口：无。
     *
     * @param roomID 房间 ID。
     * @param key 附加消息键。
     * @param value 附加消息值。
     * @return 设置房间附加信息执行结果通知
     */
    setRoomExtraInfo(roomID, key, value) {
      return ZegoExpressEngineImpl.getInstance().setRoomExtraInfo(roomID, key, value);
    }
    /**
     * 开始推流，支持多房间模式
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：用户将自己本地的音视频流推送到 ZEGO RTC 服务器 或 CDN，同一房间的其他用户通过 "streamID" 或 CDN 拉流地址就可以拉取该音视频流进行观看。
     * 业务场景：可以用于实时连麦、直播等场景下进行推流。
     * 调用时机：调用 [loginRoom] 加入房间后调用该函数。
     * 使用限制：无。
     * 注意事项：
     *   1. 开始推流前，用户可选择调用 [setVideoConfig] 设置相关视频参数，调用 [startPreview] 进行视频预览。
     *   2. 当推流成功之后，同房间内其他用户可通过监听 [onRoomStreamUpdate] 回调来获取流的新增情况。
     *   3. 在网络质量不佳的情况下，用户推流可能出现中断，SDK 会尝试重连并推流（连接成功后 SDK 会自动进行推流），开发者可通过监听 [onPublisherStateUpdate] 事件来获知当前推流状态以及错误信息。详情请参考 https://doc-zh.zego.im/faq/reconnect
     *   4. 调用 [SetRoomMode] 函数选择多房间，必须明确指定房间 ID。
     *
     * @param streamID 流 ID，长度不超过 256 的字符串。
     *   注意事项：
     *   1. 流 ID 由您自己定义。
     *   2. 需要在整个 AppID 内全局唯一，若出现在同一个 AppID 内，不同的用户各推了一条流且流名相同，将会导致后推流的用户推流失败。
     *   3. 仅支持数字，英文字符 和 '-', '_'。
     * @param channel 推流通道。
     * @param config 推流进阶配置。
     */
    startPublishingStream(streamID, channel, config) {
      return ZegoExpressEngineImpl.getInstance().startPublishingStream(streamID, channel, config);
    }
    /**
     * 停止推流，可停止指定通道的音视频流。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：用户停止发送本地的音视频流，房间内其他用户会收到流删除通知。
     * 业务场景：可以用于实时连麦、直播等场景下停止推流。
     * 调用时机：调用 [startPublishingStream] 开始推流后。
     * 使用限制：无。
     * 注意事项：
     *   1. 在停止推流之后，同房间内其他用户可通过监听 [onRoomStreamUpdate] 回调来收到流的删除通知。
     *   2. 如果用户已经启动推流，在推送新流（与之前的 streamID 不同）之前，必须要调用此函数停止当前流的推送，否则新流推送会返回失败。
     *   3. 在停止推流之后，开发者应该根据业务情况来决定是否需要停止本地预览。
     *
     * @param channel 推流通道。
     */
    stopPublishingStream(channel) {
      return ZegoExpressEngineImpl.getInstance().stopPublishingStream(channel);
    }
    /**
     * 设置指定推流通道的流附加信息。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：可通过此函数设置当前推流的流附加信息。流附加信息是流 ID 的附加信息标识，不同于流 ID 在推流过程中不可修改，流附加信息可以在对应流 ID 的推流中途修改。开发者可根据流附加信息来实现流 ID 相关的可变内容的同步。
     * 调用时机：在创建引擎 [createEngine] 之后，在推流 [startPublishingStream] 前后调用都可生效。
     * 使用限制：无。
     * 相关回调：结果会通过 [ZegoPublisherSetStreamExtraInfoCallback] 回调通知。
     *
     * @param extraInfo 流附加信息，长度不超过1024的字符串。
     * @param channel 推流通道。
     * @return 设置流附加信息执行结果通知。
     */
    setStreamExtraInfo(extraInfo, channel) {
      return ZegoExpressEngineImpl.getInstance().setStreamExtraInfo(extraInfo, channel);
    }
    /**
     * 启动/更新本地预览，支持设置其他通道的推流。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：用户通过调用此函数可以看到自己本地的画面。
     * 业务场景：可以用于实时连麦、直播等场景下的本地预览。
     * 调用时机：调用 [createEngine] 后。
     * 使用限制：无。
     * 注意事项：1. 预览功能不需要先登录房间或推流，但是在退出房间之后 SDK 内部默认会主动停止预览。2. 可以通过再次调用此函数来切换视图或修改预览模式(ZegoViewMode)。用户只能在一个视图上预览，如果再次调用 [startPreview] 传入新的视图，则预览画面只会在新视图展现。3. 可以通过调用 [setVideoMirrorMode] 函数来设置预览画面的镜像模式，移动端默认开启预览画面的镜像效果。4. 调用此函数后，SDK 会启动音视频引擎，并尝试采集音频与视频。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param channel 推流通道
     */
    startPreview(channel) {
      return ZegoExpressEngineImpl.getInstance().startPreview(channel);
    }
    /**
     * 停止本地预览，支持设置其他通道的推流
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：当本地不需要预览时可调用此函数停止预览。
     * 注意事项：停止预览不会影响推流、拉流功能。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param channel 推流通道
     */
    stopPreview(channel) {
      return ZegoExpressEngineImpl.getInstance().stopPreview(channel);
    }
    /**
     * 设置视频配置，支持设置其他通道的推流。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：设置视频帧率、码率、视频采集分辨率、视频编码输出分辨率等视频配置。
     * 业务场景：不同业务场景下的建议配置 https://doc-zh.zego.im/real-time-video-ios-oc/video/common-video-configuration
     * 默认值：默认视频采集分辨率为 360p，视频编码输出分辨率为 360p，码率为 600 kbps，帧率为 15 fps。
     * 调用时机：调用 [createEngine] 之后。
     * 使用限制：需要在 [startPreview] 前调用。在 [startPreview] 之后调用无法修改采集分辨率，仅支持修改编码分辨率、码率和帧率。
     * 注意事项：移动端分辨率的宽高与 PC 端分辨率的宽高是相反的，例：移动端的 360p 的分辨率为 360x640，而 PC 端 360p 的分辨率为 640x360。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param config 视频配置，SDK 提供常用的分辨率、帧率和码率的组合值，也可自定义分辨率、帧率和码率。
     * @param channel 推流通道。
     */
    setVideoConfig(config, channel) {
      return ZegoExpressEngineImpl.getInstance().setVideoConfig(config, channel);
    }
    /**
     * 获取当前视频配置，支持设置其他通道的推流
     *
     * 可通过此函数获取指定推流通道当前的视频帧率、码率，视频采集分辨率，视频编码输出分辨率。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param channel 推流通道
     * @return 视频配置对象
     */
    getVideoConfig(channel) {
      return ZegoExpressEngineImpl.getInstance().getVideoConfig(channel);
    }
    /**
     * 设置镜像模式，支持设置其他通道的推流。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：设置本地预览视频以及推送的视频是否开启镜像模式，具体镜像模式可以参考 https://doc-zh.zego.im/real-time-video-ios-oc/video/common-video-configuration
     * 调用时机：调用 [createEngine] 之后。
     * 使用限制：只有 SDK 负责渲染时该设置才有效。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param mirrorMode 预览或推流的镜像模式。
     * @param channel 推流通道。
     */
    setVideoMirrorMode(mirrorMode, channel) {
      return ZegoExpressEngineImpl.getInstance().setVideoMirrorMode(mirrorMode, channel);
    }
    /**
     * 设置采集视频的朝向，支持设置其他通道的推流。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：设置视频的朝向，详细的介绍可参考文档 https://doc-zh.zego.im/faq/express_video_capture_rotation
     * 业务场景：用户使用移动设备进行直播或视频通话时，可以根据现场设置不同的视频方向。
     * 调用时机：调用 [createEngine] 之后。
     * 使用限制：目前只支持 iOS 和 Android 平台。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param orientation 视频的朝向。
     * @param channel 推流通道。
     */
    setAppOrientation(orientation, channel) {
      return ZegoExpressEngineImpl.getInstance().setAppOrientation(orientation, channel);
    }
    /**
     * 设置指定推流通道的音频质量配置。
     *
     * 支持版本：1.3.4 及以上。
     * 详情描述：可通过此函数设置音频编码类型、码率、音频声道的组合值。若预设的值无法满足开发者的场景，开发者可自行根据业务要求设置符合的参数。
     * 默认值：默认的音频配置参考 [ZegoAudioConfig] 的默认值。
     * 调用时机：在创建引擎 [createEngine] 后，且在推流 [startPublishingStream] 前设置。
     * 使用限制：无。
     * 相关接口：[getAudioConfig]。
     *
     * @param config 音频质量配置。
     * @param channel 推流通道。
     */
    setAudioConfig(config, channel) {
      return ZegoExpressEngineImpl.getInstance().setAudioConfig(config, channel);
    }
    /**
     * 获取指定推流通道的当前音频质量配置。
     *
     * 支持版本：1.8.0 及以上。
     * 详情描述：可通过此函数获取当前的音频编码类型、码率、音频声道的组合值。
     * 调用时机：在创建引擎 [createEngine] 后。
     * 使用限制：无。
     * 相关接口：[setAudioConfig]。
     *
     * @param channel 推流通道。
     * @return 音频质量配置。
     */
    getAudioConfig(channel) {
      return ZegoExpressEngineImpl.getInstance().getAudioConfig(channel);
    }
    /**
     * 对指定推流通道的推流画面截图。
     *
     * 支持版本：1.17.0 及以上。
     * 详情描述：对推流画面进行截图。
     * 调用时机：在调用 [startPublishingStream] 或 [startPreview] 后调用此函数。
     * 使用限制：无。
     * 注意事项：截图的分辨率为 [setVideoConfig] 里设置的编码分辨率，若需改为采集分辨率，请调用 [setCapturePipelineScaleMode] 将采集缩放时机模式改为 [Post]。
     * 相关回调：截图结果会通过 [ZegoPublisherTakeSnapshotCallback] 回调。
     * 相关接口：[takePlayStreamSnapshot]。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param channel 推流通道。
     * @return 推流画面截图结果回调。
     */
    takePublishStreamSnapshot(channel) {
      return ZegoExpressEngineImpl.getInstance().takePublishStreamSnapshot(channel);
    }
    /**
     * 停止或恢复发送指定推流通道的音频流。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：推流时可调用此函数实现不推音频数据流，本地仍会采集和处理音频，但向网络发送静音帧数据包。
     * 业务场景：用户不希望推出任何音频数据时，可以调用该接口。该接口不影响 [onBeforeAudioPrepAudioData]。
     * 调用时机：在创建引擎 [createEngine] 后调用生效。
     * 使用限制：无。
     * 相关回调：如果在本地设置了停止发送音频流，拉本地流的远端用户可以通过监听 [onRemoteMicStateUpdate] 回调收到 `Mute` 的状态变更通知。
     * 相关接口：[mutePublishStreamVideo]。
     *
     * @param mute 是否停止发送音频流；true 表示不发送音频流；false 表示发送音频流；默认为 false。
     * @param channel 推流通道。
     */
    mutePublishStreamAudio(mute, channel) {
      return ZegoExpressEngineImpl.getInstance().mutePublishStreamAudio(mute, channel);
    }
    /**
     * 停止或恢复发送指定推流通道的视频流。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：推流时可调用此函数实现不推视频流，本地摄像头仍能正常工作，能正常采集，预览和处理视频画面，但不向网络发送视频数据。
     * 调用时机：在创建引擎 [createEngine] 后调用生效。
     * 使用限制：无。
     * 相关回调：如果在本地设置了停止发送视频流，拉本地流的远端用户可以通过监听 [onRemoteCameraStateUpdate] 回调收到 `Mute` 的状态变更通知。
     * 相关接口：[mutePublishStreamAudio]。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param mute 是否停止发送视频流；true 表示只发送音频流不发送视频流；false 表示同时发送音频和视频流；默认为 false。
     * @param channel 推流通道。
     */
    mutePublishStreamVideo(mute, channel) {
      return ZegoExpressEngineImpl.getInstance().mutePublishStreamVideo(mute, channel);
    }
    /**
     * 开始或停止指定推流通道的流量控制。
     *
     * 支持版本：1.5.0 及以上。
     * 详情描述：开启流量控制可以使 SDK 根据当前上行网络环境状况，或者在1 对1 互动场景下根据对方下行网络环境状况，调节音视频推流码率大小，以保障效果流畅。同时，可进一步指定流量控制的属性来调整相应的控制策略。
     * 默认值：默认开启。
     * 调用时机：在创建引擎 [createEngine] 后，在推流 [startPublishingStream] 之前调用生效。
     * 使用限制：仅支持 RTC 推流。
     *
     * @param enable 是否使用流量控制；true 表示开启流控；false 表示关闭流控；默认为 true。
     * @param property 流量控制的属性，位掩码格式。具体可设置为 [ZegoTrafficControlProperty] 的属性的一个或多个枚举组合。默认为 AdaptiveFPS。
     * @param channel 推流通道。
     */
    enableTrafficControl(enable, property, channel) {
      return ZegoExpressEngineImpl.getInstance().enableTrafficControl(enable, property, channel);
    }
    /**
     * 设置指定推流通道的流量控制视频码率最低值
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：设置流量控制时视频码率达到最低阈值时的控制策略。当码率低于最低阈值时，可以选择不发送视频数据或者以极低帧率发送。
     * 默认值：无视频码率最低阈值的控制效果。
     * 调用时机：在创建引擎 [createEngine] 后，在推流 [startPublishingStream] 前调用生效。
     * 使用限制：必须开启流量控制 [enableTrafficControl]。
     * 相关接口：[enableTrafficControl]。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param bitrate 最低视频码率，单位为 kbps。
     * @param mode 低于最低码率时的视频发送模式。
     * @param channel 推流通道。
     */
    setMinVideoBitrateForTrafficControl(bitrate, mode, channel) {
      return ZegoExpressEngineImpl.getInstance().setMinVideoBitrateForTrafficControl(bitrate, mode, channel);
    }
    /**
     * 设置推流端采集音量。
     *
     * 支持版本：1.13.0 及以上。
     * 详情描述：此函数用于在设备采集音量的基础上做增益处理，本端用户可控制往远端发送音频流的声音大小。
     * 默认值：默认为 100。
     * 调用时机：在创建引擎 [createEngine] 后。
     * 使用限制：在推流途中可以动态设置采集音量。
     * 相关接口：设置拉流音量 [setPlayVolume]。
     *
     * @param volume 音量增益百分比，范围为 0 ~ 200，默认值为 100，表示为设备原始采集音量的 100%.
     */
    setCaptureVolume(volume) {
      return ZegoExpressEngineImpl.getInstance().setCaptureVolume(volume);
    }
    /**
     * 增加转推至 CDN 的 URL。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：将 ZEGO RTC 服务器的音视频流转推至自定义的 CDN 内容分发网络，延迟高但是支持高并发拉流。
     * 业务场景：1. 常用于对延迟没有特别高要求的大规模直播场景。2. 由于 ZEGO RTC 服务器本身可配置支持 CDN 内容分发网络，此函数主要为自身拥有 CDN 内容分发服务的开发者使用。3. 此函数支持动态转推至多个 CDN 内容分发网络，因此开发者可以使用此函数来作为 CDN 内容分发服务的一个容灾方案。
     * 调用时机：在调用 [createEngine] 函数创建引擎后。
     * 使用限制：当调用 [enablePublishDirectToCDN] 函数设置为 true 将流直推到 CDN 时，再调用本函数将无效。
     * 注意事项：删除转推至 CDN 的 URL 需要调用 [removePublishCdnUrl]，调用 [stopPublishingStream] 不会删除转推至 CDN 的 URL。
     * 相关接口：删除转推至 CDN 的 URL [removePublishCdnUrl]，结果回调函数 [onPublisherRelayCDNStateUpdate]。
     *
     * @param streamID 流 ID。
     * @param targetURL CDN 转推地址，支持的转推地址格式有 rtmp, rtmps.
     * @return 更新 CDN 转推结果通知。
     */
    addPublishCdnUrl(streamID, targetURL) {
      return ZegoExpressEngineImpl.getInstance().addPublishCdnUrl(streamID, targetURL);
    }
    /**
     * 删除转推至 CDN 的 URL。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：当已经通过 [addPublishCdnUrl] 添加了某个 CDN 转推地址，需要将流停止转推时调用此函数。
     * 调用时机：在调用 [createEngine] 函数创建引擎后，不需要继续转推至 CDN 时。
     * 使用限制：当调用 [enablePublishDirectToCDN] 函数设置为 true 将流直推到 CDN 时，再调用本函数将无效。
     * 注意事项：此函数并不会停止推往 ZEGO RTC 服务器的音视频流。
     * 相关接口：增加转推至 CDN 的 URL [addPublishCdnUrl]，结果回调函数 [onPublisherRelayCDNStateUpdate]。
     *
     * @param streamID 流 ID。
     * @param targetURL CDN 转推地址，支持的转推地址格式有 rtmp.
     * @return 更新 CDN 转推结果通知。
     */
    removePublishCdnUrl(streamID, targetURL) {
      return ZegoExpressEngineImpl.getInstance().removePublishCdnUrl(streamID, targetURL);
    }
    /**
     * 是否直接推流到 CDN（不经过 ZEGO RTC 服务器）, 支持设置其他通道的推流。
     *
     * 支持版本：1.5.0 及以上。
     * 详情描述：是否不经过 ZEGO RTC 服务器直接推流到 CDN。
     * 业务场景：常用于对延迟没有特别高要求的大规模直播场景。
     * 默认值：默认为 false，不开启直推。
     * 调用时机：在创建引擎 [createEngine]后，开始推流[startPublishingStream] 前。
     * 注意事项：直推 CDN 功能在网络传输过程中不经过 ZEGO 实时音视频云，无法使用 ZEGO 的超低延迟音视频服务。
     * 相关接口：动态转推至 CDN 函数 [addPublishCdnUrl]、[removePublishCdnUrl]。
     *
     * @param enable 是否开启直推 CDN；true 表示开启直推 CDN；false 表示不开启直推 CDN；默认为 false。
     * @param config CDN 配置，若为 null 则使用 Zego 的后台配置。
     * @param channel 推流通道。
     */
    enablePublishDirectToCDN(enable, config, channel) {
      return ZegoExpressEngineImpl.getInstance().enablePublishDirectToCDN(enable, config, channel);
    }
    /**
     * 设置推流水印，支持设置其他通道的推流。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：给推流画面设置水印。
     * 业务场景：常用于标识推流来源的场景。
     * 调用时机：在调用 [createEngine] 函数创建引擎后。
     * 注意事项：水印的布局不能超出推流的视频编码分辨率。可在推流前或推流中途任意时刻设置。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param watermark 水印布局左上角为坐标系原点，区域不能超过编码分辨率设置的大小。若为空表示取消水印。
     * @param isPreviewVisible 是否本地预览能看见水印。
     * @param channel 推流通道。
     */
    setPublishWatermark(watermark, isPreviewVisible, channel) {
      return ZegoExpressEngineImpl.getInstance().setPublishWatermark(watermark, isPreviewVisible, channel);
    }
    /**
     * 开/关硬件编码。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：推流时是否采用硬件编码的开关，开启硬解编码后会使用 GPU 进行编码，降低 CPU 使用率。
     * 调用时机：在推流前设置才能生效，如果在推流后设置，停推后重新推流可以生效。
     * 注意事项：由于少部分机型设备硬编支持不是特别好，SDK 默认使用软件编码的方式。若开发者在某些机型测试时发现推大分辨率音视频流时设备发热严重，可考虑调用此函数开启硬编的方式。
     *
     * @param enable 是否开启硬件编码；true 表示开启硬编；false 表示关闭硬编；默认为 false。
     */
    enableHardwareEncoder(enable) {
      return ZegoExpressEngineImpl.getInstance().enableHardwareEncoder(enable);
    }
    /**
     * 设置关闭摄像头时所推静态图片的路径
     *
     * 支持版本：2.9.0 及以上。
     * 详情描述：设置关闭摄像头时所推静态图片的路径。开始正常推流后，调用 enableCamera(false) 时会开始推静态图片，调用 enableCamera(true) 时会结束推静态图片。
     * 业务场景：开发者希望关闭摄像头时，显示静态图片。例如，主播退后台的时候，会主动关闭摄像头，此时观众侧需要展示主播暂时离开的图片。
     * 调用时机：初始化引擎之后，关闭摄像头前调用本 API 进行参数配置，在关闭摄像头后，即可推静态图片。
     * 使用限制：
     *   1. 图片支持类型为 JPEG/JPG、PNG、BMP、HEIF。
     *   2. 该接口只对 SDK 视频采集有效，对自定义视频采集不生效。
     *   3. 不支持图片路径是网络链接。
     * 注意事项：
     *   1. 本地预览无法看到该静态图片。
     *   2. 外部滤镜、水印、镜像、截图都不会生效。
     *   3. 如果图片宽高比与设定的编码宽高比不一致，会按照编码宽高比进行裁剪。
     *   4. 推音频流一定要再次调用该接口并把图片路径设置为空，避免产生视频计费。
     * 平台差异：
     *   1. Windows：直接填写图片位置，如"D://dir//image.jpg"。
     *   2. iOS/macOS：如果是完整路径则添加 "file:" 前缀，如：@"file:/var/image.png"。资产则添加 "asset:" 前缀，如：@"asset:watermark"。
     *   3. Android：如果是完整路径则添加 "file:" 前缀，如："file:/sdcard/image.png"。“assets” 目录下的图片则添加 "asset:" 前缀，如："asset:watermark.png"。
     *   4. Flutter：如果是绝对路径则添加 "file:" 前缀，如："file:/sdcard/image.png"。“assets” 资源中的图片则添加 "flutter-asset://" 前缀，如："flutter-asset://assets/watermark.png"。
     *   5. UniApp：仅支持绝对路径，需要添加 "file:" 前缀，如："file:/sdcard/image.png"。
     *
     * @param filePath 图片路径
     * @param channel 推流通道。
     */
    setDummyCaptureImagePath(filePath, channel) {
      return ZegoExpressEngineImpl.getInstance().setDummyCaptureImagePath(filePath, channel);
    }
    /**
     * 设置指定推流通道的视频采集源。
     *
     * 支持版本：3.1.0 及以上。
     * 详情描述：设置视频采集源，用于在不同的视频采集源之间进行切换。
     * 业务场景：通常用于需要在不同的视频采集源之间切换的场景下。
     * 调用时机：在创建引擎 [createEngine] 后调用生效。
     * 使用限制：无。
     * 注意事项：1. 主路推流通道 ZegoPublishChannel.Main 不支持设置 ZegoVideoSourceType.Player 和 ZegoVideoSourceType.MainPublishChannel 视频输入源类型。
     *  2. 辅路推流通道 ZegoPublishChannel.Aux 使用 ZegoVideoSourceType.Player 和 ZegoVideoSourceType.MainPublishChannel 视频输入源类型时，需要确保主推流通道 ZegoPublishChannel.Main 设备正常工作。
     *  3. 抢占型视频源不允许在多通道同时使用，例如 ZegoVideoSourceType.Camera、ZegoVideoSourceType.ScreenCapture。
     *  4. 只有主路使用内部采集，辅路才可复制，且最多支持一路复制。
     *  5. 设置 ZegoVideoSourceType.Player 视频输入源类型时，请确保 ZegoMediaPlayer 实例创建成功。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param source 视频采集源类型。
     * @param channel 推流通道。
     */
    setVideoSource(source, channel) {
      return ZegoExpressEngineImpl.getInstance().setVideoSource(source, channel);
    }
    /**
     * 为指定推流通道设置音频采集源
     *
     * 支持版本：3.1.0 及以上。
     * 详情描述：设置音频采集源，用于在不同的音频采集源之间进行切换。
     * 业务场景：通常用于需要在不同的音频采集源之间切换的教育场景下。
     * 调用时机：在创建引擎 [createEngine] 后调用生效。
     * 注意事项：1. 主路推流通道 ZegoPublishChannel.Main 不支持设置 ZegoAudioSourceType.MediaPlayer 和 ZegoAudioSourceType.MainPublishChannel 音频输入源类型。
     *  2. 辅路推流通道 ZegoPublishChannel.Aux 使用 ZegoAudioSourceType.MediaPlayer 和 ZegoAudioSourceType.MainPublishChannel 音频输入源类型时，需要确保主推流通道 ZegoPublishChannel.Main 设备正常工作。 3. 抢占型音源不允许在多通道同时使用，例如 ZegoAudioSourceType.Microphone。
     *  4. 设置 ZegoAudioSourceType.MediaPlayer 音频输入源类型时，请确保 ZegoMediaPlayer 实例创建成功。
     *
     * @param source 音频采集源类型。
     * @param channel 推流通道。
     */
    setAudioSource(source, channel) {
      return ZegoExpressEngineImpl.getInstance().setAudioSource(source, channel);
    }
    /**
     * 开始拉流（从 ZEGO RTC 服务器或第三方 CDN），支持多房间模式。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：从 ZEGO RTC 服务器或第三方 CDN 拉取远端用户的音视频流进行互通。
     * 业务场景：在实时连麦或直播场景下，开发者可通过监听 [onRoomStreamUpdate] 事件回调来获取所在房间内新增的流信息，并调用此接口传入 "streamID" 进行拉流操作。
     * 调用时机：调用 [loginRoom] 加入房间后调用该函数。
     * 使用限制：无。
     * 注意事项：1. 开发者可通过再次调用此函数实现切换拉流 canvas 的操作（streamID 必须一样）。同一条流只能在唯一的视图中拉取展示，如果调用 [startPlayingStream] 传入相同的 "streamID" 和不同的视图，画面只会在新视图展现。2. 首次拉流时如果因网络原因拉流失败或拉流中断，SDK 会在 20min 内多次尝试重连并拉流。3. 在网络质量不佳的情况下，用户拉流可能出现中断，SDK 会尝试重连并拉流，可通过监听 [onPlayerStateUpdate] 事件来获知当前拉流状态以及错误信息。详情请参考 https://doc-zh.zego.im/faq/reconnect 4. 如果拉取不存在的 "streamID"，SDK 会持续尝试拉取，在该 streamID 对应的音视频流被成功推送后，该流可以真正被拉取到。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param streamID 流 ID，长度不超过 256 字节的字符串。
     *   注意事项：
     *   仅支持数字，英文字符 和 '-', '_'。
     * @param config 拉流进阶配置, [ZegoPlayerConfig] 中房间 [roomID] 为登录的房间ID。
     */
    startPlayingStream(streamID, config) {
      return ZegoExpressEngineImpl.getInstance().startPlayingStream(streamID, config);
    }
    /**
     * 停止拉流。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：停止从 ZEGO RTC 服务器拉取远端用户的音视频流。
     * 业务场景：在实时连麦场景下，开发者可通过监听 [onRoomStreamUpdate] 事件回调来获取所在房间内删除的流信息，并调用此接口传入 "streamID" 进行停止拉流操作。
     * 调用时机：调用 [loginRoom] 加入房间后调用该函数。
     * 使用限制：无。
     * 注意事项：1. 停止拉流后对此条流此前设置的属性如 [setPlayVolume]、[mutePlayStreamAudio]、[mutePlayStreamVideo] 等拉流相关的配置都会失效，需要在下次拉流之前重新设置。
     *  2.停止拉流后，iOS平台的视图默认会清除最后一帧，保持为视图的背景色。Android 平台视图默认保持在最后一帧，如果需要清除最后一帧，请联系 ZEGO 技术支持。
     *
     * @param streamID 流 ID。
     */
    stopPlayingStream(streamID) {
      return ZegoExpressEngineImpl.getInstance().stopPlayingStream(streamID);
    }
    /**
     * 拉流画面截图。
     *
     * 支持版本：1.17.0 及以上。
     * 详情描述：对指定拉流ID画面截图。
     * 调用时机：[startPlayingStream]后调用。
     * 使用限制：无。
     * 相关回调：[onPlayerTakeSnapshotResult] 截图数据回调。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param streamID 要截图的流 ID。
     * @return 拉流画面截图结果回调。
     */
    takePlayStreamSnapshot(streamID) {
      return ZegoExpressEngineImpl.getInstance().takePlayStreamSnapshot(streamID);
    }
    /**
     * 设置拉流音量。
     *
     * 支持版本：1.16.0 及以上。
     * 详情描述：设置拉流的声音大小，本端用户可控制音频流的播放音量。
     * 调用时机：[startPlayingStream] 后调用。
     * 使用限制：无。
     * 相关接口：[setAllPlayStreamVolume] 设置所有拉流音量。
     * 注意事项：停止拉流后，再次拉流需要重新设置。此函数与 [setAllPlayStreamVolume] 函数相互覆盖，最后一个调用生效。
     *
     * @param streamID 流 ID。
     * @param volume 音量百分比，取值范围为 0 ~ 200，默认值为 100。
     */
    setPlayVolume(streamID, volume) {
      return ZegoExpressEngineImpl.getInstance().setPlayVolume(streamID, volume);
    }
    /**
     * 设置所有拉流音量。
     *
     * 支持版本：2.3.0 及以上。
     * 详情描述：此函数用于设置所有拉流的声音大小，本端用户可控制所有音频流的播放音量。
     * 调用时机：[startPlayingStream]后调用。
     * 相关接口：可使用 [setPlayVolume] 设置指定音视频流的音量。
     * 使用限制：无。
     * 注意事项：与setPlayVolume函数相互覆盖,最后一个调用生效。
     *
     * @param volume 音量百分比，取值范围为 0 ~ 200，默认值为 100。
     */
    setAllPlayStreamVolume(volume) {
      return ZegoExpressEngineImpl.getInstance().setAllPlayStreamVolume(volume);
    }
    /**
     * 设置播放视频流类型。
     *
     * 支持版本：2.3.0 及以上。
     * 详情描述：当推流方通过 [setVideoConfig] 设置了 codecID 为 SVC 时，拉流方可以动态设置选用不同的流类型（小分辨率为标准图层的二分之一）。
     * 业务场景：一般情况下，在网络较弱或者渲染的 UI 窗体较小的情况下，可以选择使用拉取小分辨率的视频来达到节省带宽的目的。
     * 调用时机：[createEngine] 后可调用。
     * 使用限制：无。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param streamID 流 ID。
     * @param streamType 视频流类型。
     */
    setPlayStreamVideoType(streamID, streamType) {
      return ZegoExpressEngineImpl.getInstance().setPlayStreamVideoType(streamID, streamType);
    }
    /**
     * 设置拉流播放缓存自适应调整的区间范围。
     *
     * 支持版本：2.1.0 及以上。
     * 详情描述：设置拉流时 SDK 内部缓存自适应调整的区间范围 0-4000ms。
     * 业务场景：一般在网络环境较差的情况下，调整增大拉流的播放缓存，会显著减少音视频卡顿，但会增大延迟。
     * 调用时机：[createEngine] 后，如果有设置过，则每次重新拉流时都需要重新设置。
     * 使用限制：无。
     * 注意事项：当开发者设置的缓存区间上限超过 4000ms 时，会取值 4000 ms。当开发者设置的缓存区间上限小于缓存区间下限时，会自动将上限取值为下限。
     *
     * @param streamID 流 ID。
     * @param minBufferInterval 缓存自适应区间下限，单位毫秒。默认值为 0ms。
     * @param maxBufferInterval 缓存自适应区间上限，单位毫秒。默认值为 4000ms。
     */
    setPlayStreamBufferIntervalRange(streamID, minBufferInterval, maxBufferInterval) {
      return ZegoExpressEngineImpl.getInstance().setPlayStreamBufferIntervalRange(streamID, minBufferInterval, maxBufferInterval);
    }
    /**
     * 设置拉音视频流优先级的权重。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：设置拉音视频流优先级的权重。
     * 业务场景：当开发者业务上，需要对某音视流优先保证质量时（纯音频流下请勿使用），可使用此接口。例如：上课场景，学生拉多路流,则可设置老师流高优先级。
     * 调用时机：[startPlayingStream]之后 。
     * 使用限制：无。
     * 注意事项：默认所有音视频流的权重相同。只能设置一路流是高优先级的，以最后设置的为准。流停止之后自动恢复初始状态，所有流的权重相同。在本地网络不好的时候，保证focus流的同时，可能造成其他的卡顿更多。
     *
     * @param streamID 流 ID。
     */
    setPlayStreamFocusOn(streamID) {
      return ZegoExpressEngineImpl.getInstance().setPlayStreamFocusOn(streamID);
    }
    /**
     * 拉流是否可接收指定音频数据。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：在实时音视频互动过程中，本地用户可根据需要，通过此函数控制拉流时是否接收指定远端用户的音频数据,当开发者不接收音频收据时，可降低硬件和网络的开销。
     * 业务场景：当开发者需要快速关闭、恢复远端音频时，可调用此函数。相比重新拉流，能极大降低耗时，提升互动体验。
     * 调用时机：在调用 [createEngine] 后可调用此函数。
     * 注意事项：
     *  1. 与 [muteAllPlayAudioStreams] 一起使用时，可以互相覆盖配置。
     *  2. 与 [muteAllPlayStreamAudio] 一起使用时，只有当 [muteAllPlayStreamAudio] 函数设置为 “false”时，此函数才有效。
     *  3. 停止拉流后对此条流此前设置的属性如 [setPlayVolume]、[mutePlayStreamAudio]、[mutePlayStreamVideo] 等拉流相关的配置都会失效，需要在下次拉流之前重新设置。
     * 相关接口：可调用 [muteAllPlayStreamAudio] 函数控制是否接收所有音频数据。必须当 [muteAllPlayStreamAudio] 和 [mutePlayStreamAudio] 两个函数同时设置为 "false" 时，本地用户拉流时才能接收远端用户的音频数据：1. 当调用 [muteAllPlayStreamAudio(true)] 函数时，全局生效，即本地用户会禁止接收所有远端用户的音频数据，此时无论在 [muteAllPlayStreamAudio] 之前还是之后调用 [mutePlayStreamAudio] 函数都不生效。2. 当调用 [muteAllPlayStreamAudio(false)] 函数时，本地用户可以接收所有远端用户的音频数据，此时可再通过 [mutePlayStreamAudio] 函数控制是否接收单条音频数据。调用 [mutePlayStreamAudio(true, streamID)] 函数则本地用户可以接收该 "streamID" 之外的其他音频数据；调用 [mutePlayStreamAudio(false, streamID)] 函数则本地用户可以接收 "streamID" 的音频数据。
     *
     * @param streamID 流 ID。
     * @param mute 拉流时是否可以接收指定远端用户的音频数据，“true” 表示禁止，“false” 表示接收，默认值为 “false”。
     */
    mutePlayStreamAudio(streamID, mute) {
      return ZegoExpressEngineImpl.getInstance().mutePlayStreamAudio(streamID, mute);
    }
    /**
     * 拉流是否可接收指定视频数据。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：在实时音视频互动过程中，本地用户可根据需要，通过此函数控制拉流时是否接收指定远端用户的视频数据,当开发者不接收视频数据时，可降低硬件和网络的开销。
     * 业务场景：当开发者需要快速关闭、恢复观看远端视频画面时，可调用此函数。相比重新拉流，能极大降低耗时，提升互动体验。
     * 调用时机：在调用 [createEngine] 后可调用此函数。
     * 注意事项：
     *  1. 与 [muteAllPlayAudioStreams] 一起使用时，可以互相覆盖配置。
     *  2. 与 [muteAllPlayStreamVideo] 一起使用时，只有当 [muteAllPlayStreamVideo] 函数设置为 “false”时，此函数才有效。
     *  3. 当指定不接收视频流数据时，视图默认保持在最后一帧，如果需要清除最后一帧，请联系 ZEGO 技术支持。
     *  4. 停止拉流后对此条流此前设置的属性如 [setPlayVolume]、[mutePlayStreamAudio]、[mutePlayStreamVideo] 等拉流相关的配置都会失效，需要在下次拉流之前重新设置。
     * 相关接口：可调用 [muteAllPlayStreamVideo] 函数控制是否接收所有视频数据。必须当 [muteAllPlayStreamVideo] 和 [mutePlayStreamVideo] 两个函数同时设置为 "false" 时，本地用户拉流时才能接收远端用户的视频数据：1. 当调用 [muteAllPlayStreamVideo(true)] 函数时，全局生效，即本地用户会禁止接收所有远端用户的视频数据，此时无论在 [muteAllPlayStreamVideo] 之前还是之后调用 [mutePlayStreamVideo] 函数都不生效。2. 当调用 [muteAllPlayStreamVideo(false)] 函数时，本地用户可以接收所有远端用户的视频数据，此时可再通过 [mutePlayStreamVideo] 函数控制是否接收单条视频数据。调用 [mutePlayStreamVideo(true, streamID)] 函数则本地用户可以接收该 "streamID" 之外的其他视频数据；调用 [mutePlayStreamVideo(false, streamID)] 函数则本地用户可以接收 "streamID" 的视频数据。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param streamID 流 ID。
     * @param mute 拉流时是否可以接收指定远端用户的视频数据，“true” 表示禁止，“false” 表示接收，默认值为 “false”。SDK 内部自动拉取的流默认值为 false。
     */
    mutePlayStreamVideo(streamID, mute) {
      return ZegoExpressEngineImpl.getInstance().mutePlayStreamVideo(streamID, mute);
    }
    /**
     * 拉流是否接收所有音频数据。（当设置为true时， 调用[mutePlayStreamAudio]不会生效）
     *
     * 支持版本：2.4.0 及以上。
     * 详情描述：在实时音视频互动过程中，本地用户可根据需要，通过此函数控制拉流时是否接收所有远端用户的音频数据（包括在调用该函数后新加入房间的用户所推的音频流）。默认情况下，用户加入房间后可以接收所有远端用户推送的音频数据。当开发者不接收音频收据时，可降低硬件和网络的开销
     * 业务场景：当开发者需要快速关闭、恢复远端音频时，可调用此函数。相比重新拉流，能极大降低耗时，提升互动体验。
     * 调用时机：在调用 [createEngine] 后可调用此函数。
     * 注意事项：此接口在 SDK 生命周期内不能和 [muteAllPlayAudioStreams] 混用。
     * 相关接口：可调用 [mutePlayStreamAudio] 函数控制是否接收单条音频数据。必须当 [muteAllPlayStreamAudio] 和 [mutePlayStreamAudio] 两个函数同时设置为 "false" 时，本地用户拉流时才能接收远端用户的音频数据：1. 当调用 [muteAllPlayStreamAudio(true)] 函数时，全局生效，即本地用户会禁止接收所有远端用户的音频数据，此时无论在 [muteAllPlayStreamAudio] 之前还是之后调用 [mutePlayStreamAudio] 函数都不生效。 2. 当调用 [muteAllPlayStreamAudio(false)] 函数时，本地用户可以接收所有远端用户的音频数据，此时可再通过 [mutePlayStreamAudio] 函数控制是否接收单条音频数据。调用 [mutePlayStreamAudio(true, streamID)] 函数则本地用户可以接收该 "streamID" 之外的其他音频数据；调用 [mutePlayStreamAudio(false, streamID)] 函数则本地用户可以接收 "streamID" 的音频数据。
     *
     * @param mute 拉流时是否可以接收所有远端用户的音频数据，“true” 表示禁止，“false” 表示接收，默认值为 “false”。
     */
    muteAllPlayStreamAudio(mute) {
      return ZegoExpressEngineImpl.getInstance().muteAllPlayStreamAudio(mute);
    }
    /**
     * 拉流是否可接收所有视频数据。（当设置为true时， 调用[mutePlayStreamVideo]不会生效）
     *
     * 支持版本：2.4.0 及以上。
     * 详情描述：在实时音视频互动过程中，本地用户可根据需要，通过此函数控制拉流时是否接收所有远端用户的视频数据（包括在调用该函数后新加入房间的用户所推的视频流）。默认情况下，用户加入房间后可以接收所有远端用户推送的视频数据。当开发者不接收视频数据时，可降低硬件和网络的开销。
     * 业务场景：当开发者需要快速关闭、恢复观看远端视频画面时，可调用此函数。相比重新拉流，能极大降低耗时，提升互动体验。
     * 调用时机：在调用 [createEngine] 后可调用此函数。
     * 注意事项：
     *  1. 此接口在 SDK 生命周期内不能和 [muteAllPlayVideoStreams] 混用。
     *  2. 当指定不接收视频流数据时，视图默认保持在最后一帧，如果需要清除最后一帧，请联系 ZEGO 技术支持。
     * 相关接口：可调用 [mutePlayStreamVideo] 函数控制是否接收单条视频数据。必须当 [muteAllPlayStreamVideo] 和 [mutePlayStreamVideo] 两个函数同时设置为 "false" 时，本地用户拉流时才能接收远端用户的视频数据： 1. 当调用 [muteAllPlayStreamVideo(true)] 函数时，全局生效，即本地用户会禁止接收所有远端用户的视频数据，此时无论在 [muteAllPlayStreamVideo] 之前还是之后调用 [mutePlayStreamVideo] 函数都不生效。 2. 当调用 [muteAllPlayStreamVideo(false)] 函数时，本地用户可以接收所有远端用户的视频数据，此时可再通过 [mutePlayStreamVideo] 函数控制是否接收单条视频数据。调用 [mutePlayStreamVideo(true, streamID)] 函数则本地用户可以接收该 "streamID" 之外的其他视频数据；调用 [mutePlayStreamVideo(false, streamID)] 函数则本地用户可以接收 "streamID" 的视频数据。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param mute 拉流时是否可以接收所有远端用户的视频数据，“true” 表示禁止，“false” 表示接收，默认值为 “false”。
     */
    muteAllPlayStreamVideo(mute) {
      return ZegoExpressEngineImpl.getInstance().muteAllPlayStreamVideo(mute);
    }
    /**
     * 开/关硬件解码。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：拉流时是否使用硬件解码，开启硬件解码后 SDK 会使用 GPU 进行解码，降低 CPU 使用率。
     * 业务场景：若开发者在某些机型测试时发现拉大分辨率音视频流时设备发热严重，可考虑调用此函数开启硬件解码的方式。
     * 默认值：未调用此接口时，默认关闭硬解。
     * 调用时机：此函数需要在 [createEngine] 创建实例后调用。
     * 使用限制：无。
     * 注意事项：在拉流前设置才能生效，如果在拉流后设置，停止拉流后重新拉流才生效，此配置生效后，在下次调用生效前一直有效。
     *
     * @param enable 是否开启硬解开关，true 表示开启硬解，false 表示关闭硬解。
     */
    enableHardwareDecoder(enable) {
      return ZegoExpressEngineImpl.getInstance().enableHardwareDecoder(enable);
    }
    /**
     * 开始混流任务。
     *
     * 支持版本：1.2.1 及以上。
     * 详情描述：向 ZEGO RTC 服务器发起混流请求，服务器会寻找当前正在推的流，并根据 SDK 请求的混流任务的参数进行图层混合。当需要更新混流任务时，即输入流增加或减少时需要更新输入流列表，此时可以更新 [ZegoMixerTask] 对象 inputList 的字段并再次调用本函数传入相同的 [ZegoMixerTask] 对象更新混流任务。
     * 业务场景：常用于需要多个视频画面合成一个视频时使用混流，比如教育类，直播老师和学生的画面。
     * 调用时机：调用 [loginRoom] 登录房间后。
     * 使用限制：无。
     * 注意事项：由于客户端设备的性能考虑，SDK 的混流是在 ZEGO RTC 服务器开启混流任务进行混流。若请求开启混流任务发生异常，例如最常见的混流的输入流不存在，将会从 callback 回调的错误码给出。具体错误码请参考 [常见错误码](https://doc-zh.zego.im/real-time-video-android-java/client-sdk/error-code) 若中途某条输入流不存在了，混流任务会自动重试拉这条输入流 90 秒，90 秒之后不再重试。若所有输入流均不存在了，90秒之后服务器会自动停止混流任务。
     * 相关回调：可通过 [onMixerRelayCDNStateUpdate] 获取混流转推 CDN 状态更新通知，可通过 [onMixerSoundLevelUpdate] 获取混流中的每条单流的声浪更新通知。
     * 相关接口：可通过 [stopMixerTask] 函数停止混流。
     *
     * @param task 混流任务对象。是否必填：是。
     * @return 开始混流任务结果
     */
    startMixerTask(task) {
      return ZegoExpressEngineImpl.getInstance().startMixerTask(task);
    }
    /**
     * 停止混流任务。
     *
     * 支持版本：1.2.1 及以上。
     * 详情描述：向 ZEGO RTC 服务器发起结束混流请求。
     * 业务场景：常用于需要多个视频画面合成一个视频时使用混流，比如教育类，直播老师和学生的画面。
     * 调用时机：调用 [startMixerTask] 开始混流后。
     * 使用限制：无。
     * 注意事项：若开发者在未停止上一个混流任务的情况下启动下一个混流任务，上一个混流任务不会自动停止，直到上一个混流任务的输入流持续 90 秒都不存在之后。在启动下一个混流任务前，应当先停止上一个混流任务，以免当一个主播已经开启下一个混流任务与其他主播混流时，观众依然在拉上一个混流任务的输出流。
     * 相关接口：可通过 [startMixerTask] 函数开始混流。
     *
     * @param task 混流任务对象。是否必填：是。
     * @return 停止混流任务结果
     */
    stopMixerTask(task) {
      return ZegoExpressEngineImpl.getInstance().stopMixerTask(task);
    }
    /**
     * 开始自动混流任务
     *
     * 支持版本：2.10.0 及以上。
     * 详情描述：本地用户可调用该函数开始自动混流任务，对房间内的所有流进行混流，目前仅支持音频流自动混流。启动自动混流后，会自动混流该房间内所有流的音频，此房间内再发起的推流也会自动混入最后的输出流中。
     * 业务场景：常用于语聊房场景下，需要由客户端发起自动混流任务时。
     * 调用时机：在创建引擎后，如果目标房间已经创建，可调用该函数在目标房间开启自动混流。
     * 注意事项：在同一个房间内开启下一个自动混流任务前，请先调用 [stopAutoMixerTask] 函数结束上一次自动混流任务，以免造成当一个主播已经开启下一个自动混流任务与其他主播混流时，观众依然在一直拉上一个自动混流任务的输出流的情况。若用户未主动结束当前自动混流任务，该任务将在房间不存在之后或者输入流持续 90 秒不存在之后自动结束。
     * 相关回调：通过 [ZegoMixerStartCallback] 回调，用户可以获取函数执行结果。通过 [onAutoMixerSoundLevelUpdate] 回调，用户可以获取自动混流后声浪信息。
     * 相关接口：可调用 [stopAutoMixerTask] 函数，停止自动混流任务。
     *
     * @param task 自动混流任务对象
     * @return 开始自动混流任务结果通知
     */
    startAutoMixerTask(task) {
      return ZegoExpressEngineImpl.getInstance().startAutoMixerTask(task);
    }
    /**
     * 停止自动混流任务
     *
     * 支持版本：2.10.0 及以上。
     * 详情描述：本地用户可调用该函数结束自动混流任务。
     * 业务场景：常用于语聊房场景下，需要由客户端发起自动混流任务时。
     * 调用时机：在调用 [startAutoMixerTask] 函数开启自动混流任务后可调用该函数。
     * 注意事项：在同一个房间内调用 [startAutoMixerTask] 函数开启下一个自动混流任务前，请先调用此函数结束上一次自动混流任务，以免造成当一个主播已经开启下一个自动混流任务与其他主播混流时，观众依然在一直拉上一个自动混流任务的输出流的情况。若用户未主动结束当前自动混流任务，该任务将在房间不存在之后或者输入流持续 90 秒不存在之后自动结束。
     * 相关回调：通过 [ZegoMixerStopCallback] 回调，用户可以获取函数执行结果。
     * 相关接口：可调用 [startAutoMixerTask] 函数，开始自动混流任务。
     *
     * @param task 自动混流任务对象
     * @return 停止自动混流任务结果通知
     */
    stopAutoMixerTask(task) {
      return ZegoExpressEngineImpl.getInstance().stopAutoMixerTask(task);
    }
    /**
     * 设置是否静音（关闭麦克风）。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：此函数用于控制是否使用采集到的音频数据，静音（关闭麦克风）将会使用静音数据替换设备采集到的音频数据进行推流，此时仍然会占用麦克风设备。
     * 业务场景：用户仅关闭麦克风采集的人声，不关闭媒体播放器的音乐声音，可以调用该接口。该接口影响 [onBeforeAudioPrepAudioData]。
     * 默认值：默认为 "false"，即不静音。
     * 调用时机：在创建引擎 [createEngine] 后。
     * 使用限制：无。
     * 相关接口：若想要真正让 SDK 放弃占用麦克风，例如实现 App 退到后台后释放麦克风占用等功能，可调用 [enableAudioCaptureDevice] 函数开关音频采集设备。可使用 [isMicrophoneMuted] 来检查麦克风是否静音。
     *
     * @param mute 是否静音（关闭麦克风）；"true" 表示静音（关闭麦克风）；"false" 表示开启麦克风。
     */
    muteMicrophone(mute) {
      return ZegoExpressEngineImpl.getInstance().muteMicrophone(mute);
    }
    /**
     * 检查麦克风是否设置为静音。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：用于判断麦克风是否被设置为静音。
     * 调用时机：在创建引擎 [createEngine] 后。
     * 使用限制：无。
     * 相关接口：[muteMicrophone]。
     *
     * @return 麦克风是否静音；"true" 表示麦克风静音；"false" 表示麦克风开启中（没有被静音）。
     */
    isMicrophoneMuted() {
      return ZegoExpressEngineImpl.getInstance().isMicrophoneMuted();
    }
    /**
     * 设置是否静音（关闭音频输出）。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：设置静音后，SDK 所有声音都不会播放，包括拉流、媒体播放器等。
     * 默认值：默认为 "false"，即不静音。
     * 调用时机：在创建引擎 [createEngine] 后。
     * 使用限制：无。
     *
     * @param mute 是否静音(关闭音频输出)；"true" 表示静音(关闭音频输出)；"false" 表示开启音频输出。
     */
    muteSpeaker(mute) {
      return ZegoExpressEngineImpl.getInstance().muteSpeaker(mute);
    }
    /**
     * 检查音频输出是否静音。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：用于判断音频输出是否静音。
     * 调用时机：在创建引擎 [createEngine] 后。
     * 使用限制：无。
     * 相关接口：[muteSpeaker]。
     *
     * @return 音频输出是否静音；"true" 表示音频输出静音；"false" 表示音频输出开启中（没有被静音）。
     */
    isSpeakerMuted() {
      return ZegoExpressEngineImpl.getInstance().isSpeakerMuted();
    }
    /**
     * 设置音频设备模式。
     *
     * 支持版本：2.22.0 及以上。
     * 详情描述：根据场景需要选择音频设备模式(仅 Android 和 iOS 支持)。
     * 使用场景：如实时 KTV 场景下，必须使用 General 模式，但是在语聊房场景下，为了避免第三方音乐的声音被采集，所以会要求使用 Communication2 或者 Communication3 模式。如何设置音频设备模式，请参考 [https://doc-zh.zego.im/faq/AudioDeviceMod?product=ExpressVideo&platform=macos](https://doc-zh.zego.im/faq/AudioDeviceMod?product=ExpressVideo&platform=macos)
     * 调用时机：在创建引擎 [createEngine] 之后。
     * 注意事项：该接口会触发设备的启动切换，建议不要频繁调用，避免不必要的开销与硬件问题。该接口可能导致音量模式在通话/媒体间切换，若媒体音量和通话音量不一致，可能导致音量变化。
     *
     * @param deviceMode 音频设备模式
     */
    setAudioDeviceMode(deviceMode) {
      return ZegoExpressEngineImpl.getInstance().setAudioDeviceMode(deviceMode);
    }
    /**
     * 开/关音频采集设备。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：此函数用于控制是否使用音频采集设备。如果关闭音频采集设备，则 SDK 不会再占用音频设备，当然如果此时正在推流，默认情况下会使用静音数据做为音频数据进行推流。注意 Linux 平台不支持该功能
     * 使用场景：当用户从不需要用到音频的时候，可以调用此函数关闭音频采集。
     * 默认值：默认为 "true"。
     * 调用时机：在创建引擎 [createEngine] 后。
     * 使用限制：无。
     * 相关接口：硬件上关闭或打开麦克风是耗时操作，用户频繁操作时有一定的性能开销，一般推荐使用 [muteMicrophone]。
     *
     * @param enable 是否开启音频采集设备；"true" 表示打开音频采集设备；"false" 表示关闭音频采集设备。
     */
    enableAudioCaptureDevice(enable) {
      return ZegoExpressEngineImpl.getInstance().enableAudioCaptureDevice(enable);
    }
    /**
     * 获取当前音频路由。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：音频路由是指 App 在播放音频时使用的音频输出设备，常见的音频路由有：扬声器、听筒、耳机、蓝牙设备等。
     * 调用时机：在创建引擎 [createEngine] 后。
     * 使用限制：win 或 mac 平台下不支持。
     * 相关接口：设置音频路由到扬声器 [setAudioRouteToSpeaker]。
     */
    getAudioRouteType() {
      return ZegoExpressEngineImpl.getInstance().getAudioRouteType();
    }
    /**
     * 设置音频路由到扬声器。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：是否使用扬声器播放音频，当选择不使用内置扬声器播放声音时，SDK 会根据系统调度选择当前优先级最高的音频输出设备播放声音，常见的音频路由有：听筒、耳机、蓝牙设备等。
     * 调用时机：在创建引擎 [createEngine] 后。
     * 使用限制：只支持听筒和扬声器的切换，如果是蓝牙耳机或者有线耳机不支持通过该接口路由到扬声器。
     * 相关接口：获取当前音频路由 [getAudioRouteType]。
     *
     * @param defaultToSpeaker 是否使用内置扬声器播放声音，"true" 表示使用内置扬声器播放声音，"false" 表示使用当前系统调度的优先级最高的音频输出设备播放声音。
     */
    setAudioRouteToSpeaker(defaultToSpeaker) {
      return ZegoExpressEngineImpl.getInstance().setAudioRouteToSpeaker(defaultToSpeaker);
    }
    /**
     * 开/关摄像头，支持设置其他通道的推流。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：此函数用于控制是否启动摄像头的采集，关闭摄像头后，将不会进行视频采集，此时本地预览和推流都将没有视频数据。
     * 默认值：默认为 "true"，即打开摄像头。
     * 调用时机：在创建引擎 [createEngine] 后。
     * 使用限制：无。
     * 注意事项：在使用自定义视频采集功能 [enableCustomVideoCapture] 的情况下，由于开发者接管了视频数据的采集，SDK 不再负责视频数据的采集，但此函数依然会影响是否进行编码的行为。因此开发者使用自定义视频采集时，请确保此函数的值为 "true"。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param enable 是否打开摄像头；"true" 表示打开摄像头；"false" 表示关闭摄像头。
     * @param channel 推流通道
     */
    enableCamera(enable, channel) {
      return ZegoExpressEngineImpl.getInstance().enableCamera(enable, channel);
    }
    /**
     * 切换前后摄像头，支持指定推流通道。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：此函数用于控制 [ZegoVideoSourceTypeCamera] 使用前置摄像头或者后置摄像头（仅 Android 和 iOS 支持）。
     * 默认值：默认为 "true"，即使用前置摄像头。
     * 调用时机：在创建引擎 [createEngine] 后。
     * 使用限制：无。
     * 注意事项：在开启自定义视频采集功能 [enableCustomVideoCapture] 的情况下，由于开发者接管了视频数据的采集，SDK 不再负责视频数据的采集，本函数不再有效。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param enable [ZegoVideoSourceTypeCamera] 是否采用前置摄像头；true: 表示使用前置摄像头；false: 表示使用后置摄像头。
     * @param channel 推流通道。
     */
    useFrontCamera(enable, channel) {
      return ZegoExpressEngineImpl.getInstance().useFrontCamera(enable, channel);
    }
    /**
     * 设置摄像头变焦倍数，支持指定推流通道号。每次摄像头重新启动时，摄像头变焦倍数都将会恢复初始值 (1.0)。
     *
     * 支持版本：1.20.0 及以上。
     * 详情描述：设置摄像头变焦倍数。
     * 调用时机：在开启预览 [startPreview] 后调用。
     * 使用限制：摄像头启动后设置才生效。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param factor 摄像头变焦倍数，最小值为 1.0，最大值为 [getCameraMaxZoomFactor] 的返回值。
     * @param channel 推流通道
     */
    setCameraZoomFactor(factor, channel) {
      return ZegoExpressEngineImpl.getInstance().setCameraZoomFactor(factor, channel);
    }
    /**
     * 获取摄像头最大变焦倍数，支持指定推流通道号。
     *
     * 支持版本：1.20.0 及以上。
     * 详情描述：获取摄像头最大变焦倍数。
     * 调用时机：摄像头启动成功后调用才有效，一般可以在收到采集首帧回调 [onPublisherCapturedVideoFirstFrame] 的时候调用。
     * 使用限制：无。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param channel 推流通道
     * @return 摄像头最大变焦倍数
     */
    getCameraMaxZoomFactor(channel) {
      return ZegoExpressEngineImpl.getInstance().getCameraMaxZoomFactor(channel);
    }
    /**
     * 启动声浪监控，支持开启进阶功能。
     *
     * 支持版本：2.10.0 及以上。
     * 详情描述：启动监控后可通过 [onCapturedSoundLevelUpdate] 回调接收本地采集音频声浪，以及 [onRemoteSoundLevelUpdate] 回调接收远端拉流音频声浪。开发者可在进入房间之前，调用 [startPreview] 与此函数，并与 [onCapturedSoundLevelUpdate] 结合来判断音频设备是否正常工作。
     * 业务场景：在推拉流过程中，判断麦上的用户谁在说话，并做 UI 展示。
     * 调用时机：在创建引擎 [createEngine] 后。
     * 注意事项：
     *   1. [onCapturedSoundLevelUpdate] 与 [onRemoteSoundLevelUpdate] 回调通知周期为参数设置的值。
     *   2. 启动声浪监控后，即使未启动本地音频采集，onCapturedSoundLevelUpdate也会有回调，声浪值为0。
     *
     * @param config 启动声浪监控的配置。
     */
    startSoundLevelMonitor(config) {
      return ZegoExpressEngineImpl.getInstance().startSoundLevelMonitor(config);
    }
    /**
     * 停止声浪监控。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：停止监控后将停止回调本地采集以及远端拉流的音频声浪回调。
     * 调用时机：在创建引擎 [createEngine] 后。
     * 相关接口：可通过 [startSoundLevelMonitor] 启动声浪监控。
     */
    stopSoundLevelMonitor() {
      return ZegoExpressEngineImpl.getInstance().stopSoundLevelMonitor();
    }
    /**
     * 开启/关闭 耳返。
     *
     * 支持版本：1.9.0 及以上。
     * 详情描述：开启耳返，用户使用麦克风采集声音时会听到自己的声音。
     * 调用时机：在创建引擎 [createEngine] 后。
     * 默认值：关闭。
     * 注意事项：
     *   1. 同时连接耳机和麦克风时该设置才实际生效。
     *   2. 耳返默认是在采集之后、前处理之前返回，如果需要在前处理之后返回请咨询 ZEGO 技术支持。
     *
     * @param enable true: 开启耳返， false: 关闭耳返。
     */
    enableHeadphoneMonitor(enable) {
      return ZegoExpressEngineImpl.getInstance().enableHeadphoneMonitor(enable);
    }
    /**
     * 设置耳返音量。
     *
     * 支持版本：1.9.0 及以上。
     * 详情描述：设置耳返音量。
     * 调用时机：在创建引擎 [createEngine] 后。
     * 注意事项：同时连接耳机和麦克风时该设置才实际生效。
     * 相关接口：可通过 [enableHeadphoneMonitor] 开关耳返。
     *
     * @param volume 采集耳返音量大小，取值 [0, 200]，默认 60。
     */
    setHeadphoneMonitorVolume(volume) {
      return ZegoExpressEngineImpl.getInstance().setHeadphoneMonitorVolume(volume);
    }
    /**
     * 开启/关闭 手电筒。
     *
     * 支持版本：3.6.0 及以上。
     * 详情描述：是否开启设备的手电筒。
     * 调用时机：需要在 [createEngine] 之后调用。
     *
     * @param enable 开启或关闭。
     * @param channel 推流通道
     */
    enableTorch(enable, channel) {
      return ZegoExpressEngineImpl.getInstance().enableTorch(enable, channel);
    }
    /**
     * 是否开启回声消除。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：打开回声消除， SDK 会对采集到的音频数据进行过滤以降低音频中的回音成分。
     * 业务场景：当需要降低回声以提高通话质量和用户体验时，可以开启此功能。
     * 调用时机：需要在 [createEngine] 之后调用。
     * 注意事项：回声消除功能仅支持处理经过 SDK 播放的声音，例如拉流、媒体播放器、音效播放器等功能播放的声音。未调用此函数前，SDK 内部会自动判断是否需要使用 AEC，一旦调用了此函数则不再自动判断。
     * 使用限制：无。
     * 相关接口：开发者可通过 [enableHeadphoneAEC] 以设置当使用耳机时是否也开启回声消除；可通过 [setAECMode] 设置回声消除的模式。
     *
     * @param enable 是否开启回声消除；true 表示开启；false 表示关闭
     */
    enableAEC(enable) {
      return ZegoExpressEngineImpl.getInstance().enableAEC(enable);
    }
    /**
     * 是否在使用耳机时开启回声消除。
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：当使用 [enableAEC] 开启了回声消除后，对于移动端设备来说只在使用扬声器时开启。如果需要在使用耳机时开启或者关闭回声消除，请调用此函数。
     * 业务场景：当移动端设备连接了一个外置声卡作为音频输出源时，为了消除这种情况下的回声，需要调用此函数开启回声消除。
     * 默认值：Android 默认关闭，iOS 默认开启。
     * 调用时机：需要在 [createEngine] 之后，[startPublishingStream]、 [startPlayingStream]、 [startPreview]、 [createMediaPlayer]、 [createAudioEffectPlayer] 和 [createRealTimeSequentialDataManager] 之前调用。
     * 注意事项：开启回声消除会增加耳返延迟。在 iOS 平台，SDK 内部无法区分耳机跟外置声卡，如果使用此函数关闭使用耳机时的系统回声消除，则在用户接入外部声卡时会采集外部声卡播放的声音，导致回声问题。
     * 使用限制：无。
     * 相关接口：不使用耳机时可通过 [enableAEC] 设置 SDK 是否开启回声消除。
     * 平台差异：仅支持 iOS 和 Android。
     *
     * @param enable 是否开启；true 表示开启；false 表示关闭。
     */
    enableHeadphoneAEC(enable) {
      return ZegoExpressEngineImpl.getInstance().enableHeadphoneAEC(enable);
    }
    /**
     * 设置回声消除模式
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：当使用 [enableAEC] 开启了回声消除后，可通过此函数切换不同的回声消除模式以控制消除回声数据的程度。
     * 业务场景：当默认的回声消除效果不符合预期时，可通过此函数调整回声消除模式。
     * 默认值：未调用此函数时，默认的回声消除模式为 [Aggressive] 激进模式。
     * 调用时机：需要在 [createEngine] 之后调用。
     * 使用限制：仅在开启了回声消除功能后此函数设置的值才有效。
     *
     * @param mode 回声消除模式
     */
    setAECMode(mode) {
      return ZegoExpressEngineImpl.getInstance().setAECMode(mode);
    }
    /**
     * 开/关自动增益控制
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：开启该功能后，SDK 能够自动调节麦克风音量，适应远近拾音，保持音量稳定。
     * 业务场景：当需要保障音量稳定性以提高通话质量和用户体验时，可以开启此功能。
     * 调用时机：需要在 [createEngine] 之后调用。
     * 注意事项：未调用此函数前，SDK 内部会自动判断是否需要使用 AGC，一旦调用了此函数则不再自动判断。
     * 使用限制：无。
     *
     * @param enable 是否开启自动增益控制；true 表示开启；false 表示关闭
     */
    enableAGC(enable) {
      return ZegoExpressEngineImpl.getInstance().enableAGC(enable);
    }
    /**
     * 开/关噪声抑制
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：开启该功能后，可以使人声更加清晰。
     * 业务场景：当需要抑制噪声以提高通话质量和用户体验时，可以开启此功能。
     * 调用时机：需要在 [createEngine] 之后调用。
     * 相关接口：此功能对持续性的噪声（例如下雨声等白噪音）抑制效果较好，如果需要抑制瞬态噪声，请使用 [enableTransientANS]；可通过 [setANSMode] 设置噪声抑制的模式。
     * 注意事项：未调用此函数前，SDK 内部会自动判断是否需要使用 ANS，一旦调用了此函数则不再自动判断。
     * 使用限制：无。
     *
     * @param enable 是否开启噪声抑制；true 表示开启噪声抑制；false 表示关闭噪声抑制
     */
    enableANS(enable) {
      return ZegoExpressEngineImpl.getInstance().enableANS(enable);
    }
    /**
     * 开/关瞬态噪声抑制
     *
     * 支持版本：1.17.0 及以上。
     * 详情描述：用于抑制敲击键盘、桌子等瞬态噪声。
     * 业务场景：当需要抑制瞬态噪声以提高通话质量和用户体验时，可以开启此功能。
     * 默认值：未调用此函数时，默认不开启瞬态噪声抑制。
     * 调用时机：需要在 [createEngine] 之后调用。
     * 相关接口：此函数开启后不会抑制常规噪声，如果需要开启常规噪声抑制，请使用 [enableANS]
     * 使用限制：无。
     *
     * @param enable 是否开启瞬态噪声抑制；true 表示开启；false 表示关闭
     */
    enableTransientANS(enable) {
      return ZegoExpressEngineImpl.getInstance().enableTransientANS(enable);
    }
    /**
     * 设置音频噪声抑制模式
     *
     * 支持版本：1.1.0 及以上。
     * 详情描述：当使用 [enableANS] 开启了噪声抑制后，可通过此函数切换不同的噪声抑制模式以控制抑制噪声数据的程度。
     * 业务场景：当默认的噪声抑制效果不符合预期时，可通过此函数调整噪声抑制模式。
     * 默认值：未调用此函数时，默认的噪声抑制模式为 [Medium] 中等模式。
     * 调用时机：需要在 [createEngine] 之后调用。
     * 使用限制：仅在开启了噪声抑制功能后此函数设置的值才有效。
     *
     * @param mode 噪声抑制模式
     */
    setANSMode(mode) {
      return ZegoExpressEngineImpl.getInstance().setANSMode(mode);
    }
    /**
     * 开启 Effects 美颜环境。
     *
     * 支持版本：2.16.0 及以上。
     * 详情描述：开启 Effects 美颜环境。SDK 内部会使用固定的视频帧数据类型进行传输，Windows 平台只支持视频帧裸数据， Apple 平台只支持 CVPixelBuffer，Android 平台只支持 texture2d。
     * 业务场景：常用于视频通话、直播等场景。
     * 默认值：未调用此函数时，默认不启动美颜环境。
     * 调用时机：必须在调用 [startPreview]、[startPublishingStream] 之前设置。如果需要修改配置，请先调用 [logoutRoom] 登出房间，否则不会生效。
     * 相关接口：[enableEffectsBeauty] 开关美颜，[setEffectsBeautyParam] 设置美颜参数。
     * 注意事项：此美颜功能为基础功能，如不符合开发者的预期，可使用自定义视频前处理功能 [enableCustomVideoProcessing] 或者自定义视频采集功能 [enableCustomVideoCapture] 对接即构 AI 美颜 SDK [ZegoEffects] https://doc-zh.zego.im/ai-effects-android-java/overview/overview 以获得最佳效果。
     * 使用限制：此函数只支持 Android 系统 5.0 及以上，Android SDK 版本 21 及以上。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     */
    startEffectsEnv() {
      return ZegoExpressEngineImpl.getInstance().startEffectsEnv();
    }
    /**
     * 关闭 Effects 美颜环境。
     *
     * 支持版本：2.16.0 及以上。
     * 详情描述：关闭 Effects 美颜环境。
     * 业务场景：常用于视频通话、直播等场景。
     * 调用时机：必须在调用 [startPreview]、[startPublishingStream] 之前设置。如果需要修改配置，请先调用 [logoutRoom] 登出房间，否则不会生效。
     * 相关接口：[enableEffectsBeauty] 开关美颜，[setEffectsBeautyParam] 设置美颜参数。
     * 注意事项：此美颜功能为基础功能，如不符合开发者的预期，可使用自定义视频前处理功能 [enableCustomVideoProcessing] 或者自定义视频采集功能 [enableCustomVideoCapture] 对接即构 AI 美颜 SDK [ZegoEffects] https://doc-zh.zego.im/ai-effects-android-java/overview/overview 以获得最佳效果。
     * 使用限制：此函数只支持 Android 系统 5.0 及以上，Android SDK 版本 21 及以上。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     */
    stopEffectsEnv() {
      return ZegoExpressEngineImpl.getInstance().stopEffectsEnv();
    }
    /**
     * 开启或关闭美颜效果。
     *
     * 支持版本：2.16.0 及以上。
     * 详情描述：支持基础美颜功能，包括美白、红润、磨皮、锐化。
     * 业务场景：通常用于视频通话、直播等场景。
     * 调用时机：必须在调用 [startEffectsEnv] 开启美颜环境后才能调用此函数。
     * 默认值：未调用此函数时，默认不开启美颜效果。
     * 相关接口：可调用 [setEffectsBeautyParam] 函数调整美颜参数。
     * 注意事项：此美颜功能为基础功能，如不符合开发者的预期，可使用自定义视频前处理功能 [enableCustomVideoProcessing] 或者自定义视频采集功能 [enableCustomVideoCapture] 对接即构 AI 美颜 SDK [ZegoEffects] https://doc-zh.zego.im/ai-effects-android-java/overview/overview 以获得最佳效果。
     * 使用限制：此函数如果使用在 Android 平台上只支持 5.0 及以上，SDK 版本 21 及以上。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param enable 是否开启美颜效果，true 开启；false 关闭，默认为 false。
     */
    enableEffectsBeauty(enable) {
      return ZegoExpressEngineImpl.getInstance().enableEffectsBeauty(enable);
    }
    /**
     * 设置美颜效果参数。
     *
     * 支持版本：2.16.0 及以上。
     * 详情描述：设置美颜参数，包括美白、红润、磨皮、锐化。
     * 业务场景：通常用于视频通话、直播等场景。
     * 调用时机：必须在调用 [startEffectsEnv] 开启美颜环境后才能调用此函数。
     * 相关接口：可调用 [enableEffectsBeauty] 开启或关闭美颜效果。
     * 使用限制：此函数只支持 Android 系统 5.0 及以上，Android SDK 版本 21 及以上。
     * 注意：此函数仅在 ZegoExpressVideo SDK 中有效！
     *
     * @param param 美颜选项参数。
     */
    setEffectsBeautyParam(param) {
      return ZegoExpressEngineImpl.getInstance().setEffectsBeautyParam(param);
    }
    /**
     * 发送房间广播消息。
     *
     * 支持版本：1.2.1 及以上。
     * 详情描述：向房间发送广播消息，已经登录相同房间的用户能收到消息，消息可靠。
     * 业务场景：一般在直播房间内使用。
     * 调用时机：调用 [loginRoom] 登录房间之后。
     * 使用限制：同一房间内的广播消息发送频率不能高于 10条/s。关于此函数的使用限制，请参考 https://doc-zh.zego.im/real-time-video-android-java/best-practice/restrictions 或联系 ZEGO 技术支持。
     * 相关回调：可通过 [onIMRecvBroadcastMessage] 接收到房间广播消息。
     * 相关接口：可通过 [sendBarrageMessage] 函数发送弹幕消息，可通过 [sendCustomCommand] 函数发送自定义信令。
     *
     * @param roomID 房间 ID，不得为空，最大长度小于 128 字节的字符串。
     *   注意事项：
     *   1.房间 ID 由您自己定义。
     *   2. 仅支持数字，英文字符 和 '~', '!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '_', '+', '=', '-', '`', ';', '’', ',', '.', '<', '>', '\'。
     *   3. 如果需要与 Web SDK 互通，请不要使用 '%'。
     * @param message 消息内容。是否必填：是。取值范围：长度不超过 1024 字节。
     * @return 发送广播消息结果通知。是否必填：否。注意事项：传 [null] 则意味着不接收回调通知。
     */
    sendBroadcastMessage(roomID, message) {
      return ZegoExpressEngineImpl.getInstance().sendBroadcastMessage(roomID, message);
    }
    /**
     * 发送房间弹幕消息。
     *
     * 支持版本：1.5.0 及以上。
     * 详情描述：向房间发送弹幕消息，已经登录相同房间的用户能收到消息，消息不可靠。
     * 业务场景：一般用于房间内有大量消息收发，且不需要保证消息可靠性的场景，例如直播弹幕。
     * 调用时机：调用 [loginRoom] 登录房间之后。
     * 使用限制：同一房间内的弹幕消息发送频率不能高于 20条/s。关于此函数的使用限制，请参考 https://doc-zh.zego.im/real-time-video-android-java/best-practice/restrictions 或联系 ZEGO 技术支持。
     * 相关回调：可通过 [onIMRecvBarrageMessage] 接收到房间弹幕消息。
     * 相关接口：可通过 [sendBroadcastMessage] 函数发送广播消息，可通过 [sendCustomCommand] 函数发送自定义信令。
     *
     * @param roomID 房间 ID，不得为空，最大长度小于 128 字节的字符串。
     *   注意事项：
     *   1.房间 ID 由您自己定义。
     *   2. 仅支持数字，英文字符 和 '~', '!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '_', '+', '=', '-', '`', ';', '’', ',', '.', '<', '>', '\'。
     *   3. 如果需要与 Web SDK 互通，请不要使用 '%'。
     * @param message 消息内容。是否必填：是。取值范围：长度不超过 1024 字节。
     * @return 发送弹幕消息结果通知。
     */
    sendBarrageMessage(roomID, message) {
      return ZegoExpressEngineImpl.getInstance().sendBarrageMessage(roomID, message);
    }
    /**
     * 发送自定义信令。
     *
     * 支持版本：1.2.1 及以上。
     * 详情描述：向已经登录相同房间的其他用户发送点对点的信令，消息可靠。
     * 业务场景：一般用于远程控制信令或用户与用户之间的消息发送。
     * 调用时机：调用 [loginRoom] 登录房间之后。
     * 使用限制：同一房间内向单个用户发送的自定义消息频率不能高于 200条/s，向多个用户发送的自定义消息不能高于 10条/s。关于此函数的使用限制，请参考 https://doc-zh.zego.im/real-time-video-android-java/best-practice/restrictions 或联系 ZEGO 技术支持。
     * 相关回调：可通过 [onIMRecvCustomCommand] 接收到房间自定义信令。
     * 相关接口：可通过 [sendBroadcastMessage] 函数发送广播消息，可通过 [sendBarrageMessage] 函数发送弹幕消息。
     * 隐私保护声明：请勿在此接口填写用户敏感信息，包括但不限于手机号、身份证号、护照编号、真实姓名等。
     *
     * @param roomID 房间 ID，不得为空，最大长度小于 128 字节的字符串。
     *   注意事项：
     *   1.房间 ID 由您自己定义。
     *   2. 仅支持数字，英文字符 和 '~', '!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '_', '+', '=', '-', '`', ';', '’', ',', '.', '<', '>', '\'。
     *   3. 如果需要与 Web SDK 互通，请不要使用 '%'。
     * @param command 自定义信令内容。是否必填：是。取值范围：最大长度为 1024 字节。注意事项：为保护隐私，请勿在此接口填写用户敏感信息，包括但不限于手机号、身份证号、护照编号、真实姓名等。
     * @param toUserList 信令的接收者列表。是否必填：是。取值范围：用户列表或者 [null]。注意事项：为 [null] 时 SDK 会向房间内所有用户发送自定义信令。
     * @return 发送弹幕消息结果通知。
     */
    sendCustomCommand(roomID, command, toUserList) {
      return ZegoExpressEngineImpl.getInstance().sendCustomCommand(roomID, command, toUserList);
    }
    /**
     * 创建媒体播放器实例对象。
     *
     * 支持版本：2.1.0 及以上。
     * 详情描述：创建媒体播放器实例对象。
     * 业务场景：常用于播放媒体资源场景，例如播放视频文件，结合自定义视频采集将媒体资源的视频数据推送出去，远端可拉流观看。
     * 调用时机：在初始化 SDK [createEngine] 之后。
     * 使用限制：目前最多支持创建 10 个实例，超过后将返回 null。
     * 注意事项：媒体播放器的实例越多，对设备的性能开销越大。
     * 相关接口：用户可以调用 [destroyMediaPlayer] 销毁媒体播放器实例对象。
     *
     * @return 媒体播放器实例，超过最大数量限制后将返回 null。
     */
    createMediaPlayer() {
      return ZegoExpressEngineImpl.getInstance().createMediaPlayer();
    }
    /**
     * 销毁媒体播放器实例对象。
     *
     * 支持版本：2.1.0 及以上。
     * 详情描述：销毁媒体播放器实例对象。
     * 相关接口：用户可以调用 [createMediaPlayer] 创建媒体播放器实例对象。
     *
     * @param mediaPlayer 媒体播放器实例对象。
     */
    destroyMediaPlayer(mediaPlayer) {
      return ZegoExpressEngineImpl.getInstance().destroyMediaPlayer(mediaPlayer);
    }
    /**
     * 开始本地录制，直接将音视频数据录制到本地文件。
     *
     * 支持版本：1.10.0 及以上。
     * 详情描述：开始录制本端音频或音视频，直接将音视频数据录制到本地文件，录制的数据将与该通道推流的数据一致。
     * 使用限制：无。
     * 注意事项：录制过程中不可以停止预览 [stopPreview] 或停止推流 [stopPublishingStream]，否则 SDK 将主动结束当前录制任务。媒体播放器的数据需要混入到推流中才能录制。
     * 相关回调：开始录制后将会收到 [onCapturedDataRecordStateUpdate] 录制状态回调和 [onCapturedDataRecordProgressUpdate] 录制进度回调。
     *
     * @param config 录制配置对象。
     * @param channel 推流通道。
     */
    startRecordingCapturedData(config, channel) {
      return ZegoExpressEngineImpl.getInstance().startRecordingCapturedData(config, channel);
    }
    /**
     * 结束录制本端音频或音视频。
     *
     * 支持版本：1.10.0 及以上。
     * 详情描述：结束录制本端音频或音视频。
     * 调用时机：在 [startRecordingCapturedData] 之后。
     * 使用限制：无。
     *
     * @param channel 推流通道。
     */
    stopRecordingCapturedData(channel) {
      return ZegoExpressEngineImpl.getInstance().stopRecordingCapturedData(channel);
    }
    /**
     * 开启本地采集自定义音频处理（耳返前）。
     *
     * 支持版本：1.13.0 及以上。
     * 详情描述：开启自定义音频处理（耳返前），开发者可以通过 [onProcessCapturedAudioData] 收到本地采集的音频帧，并且可以对音频数据进行修改。
     * 业务场景：如果开发者想在采集音频数据后或拉取远端音频数据渲染前，通过自定义处理实现特殊功能（例如变声、美声等）时。
     * 调用时机：需要在 [startPublishingStream]、 [startPlayingStream]、 [startPreview]、 [createMediaPlayer]、 [createAudioEffectPlayer] 和 [createRealTimeSequentialDataManager] 之前调用才有效。
     * 使用限制：无。
     *
     * @param enable 是否开启本地采集自定义音频处理。
     * @param config 自定义音频处理配置。
     */
    enableCustomAudioCaptureProcessing(enable, config) {
      return ZegoExpressEngineImpl.getInstance().enableCustomAudioCaptureProcessing(enable, config);
    }
    /**
     * 开启本地采集自定义音频处理（耳返后）。
     *
     * 支持版本：1.13.0 及以上。
     * 详情描述：开启自定义音频处理（耳返后），开发者可以通过 [onProcessCapturedAudioDataAfterUsedHeadphoneMonitor] 收到本地采集的音频帧，并且可以对音频数据进行修改。
     * 业务场景：如果开发者想在采集音频数据后或拉取远端音频数据渲染前，通过自定义处理实现特殊功能（例如变声、美声等）时。
     * 调用时机：需要在 [startPublishingStream]、 [startPlayingStream]、 [startPreview]、 [createMediaPlayer]、 [createAudioEffectPlayer] 和 [createRealTimeSequentialDataManager] 之前调用才有效。
     * 使用限制：无。
     *
     * @param enable 是否开启本地采集自定义音频处理。
     * @param config 自定义音频处理配置。
     */
    enableCustomAudioCaptureProcessingAfterHeadphoneMonitor(enable, config) {
      return ZegoExpressEngineImpl.getInstance().enableCustomAudioCaptureProcessingAfterHeadphoneMonitor(enable, config);
    }
    /**
     * 开启抛出与伴奏对齐的音频混音数据功能。
     *
     * 支持版本：2.22.0 及以上。
     * 详情描述：开启抛出与伴奏对齐的音频混音数据功能，开发者可以通过 [onAlignedAudioAuxData] 收到对齐后的音频混音数据。
     * 业务场景：KTV 场景下，若用户想录制人声和伴奏进行处理，可使用该功能。
     * 调用时机：需要在 [createEngine] 之后调用有效。
     * 使用限制：无。
     * 注意事项：开启抛出与伴奏对齐的音频混音数据功能后，推流数据不含有音频混音数据。
     *
     * @param enable 是否开启抛出对齐的音频混音数据功能。
     * @param param 音频帧参数。目前支持 8k、16k、32k、44.1k、48k 的采样率，支持单声道、双声道。
     */
    enableAlignedAudioAuxData(enable, param) {
      return ZegoExpressEngineImpl.getInstance().enableAlignedAudioAuxData(enable, param);
    }
    /**
     * 开启抛出 SDK 内部音频前处理前的音频数据功能。
     *
     * 支持版本：3.11.0 及以上。
     * 详情描述：开启抛出 SDK 内部音频前处理前的音频数据功能，开发者可以通过 [onBeforeAudioPrepAudioData] 收到 SDK 内部音频前处理前的音频数据。
     * 调用时机：需要在 [createEngine] 之后调用有效。
     * 使用限制：无。
     *
     * @param enable 是否开启抛出 SDK 内部音频前处理前的音频数据功能。
     * @param param 音频帧参数。目前支持 0、16k、32k、44.1k、48k 的采样率，0 表示使用 SDK 内部使用的采样率；支持未知声道、单声道、双声道，未知声道表示使用 SDK 内部使用的声道数。
     */
    enableBeforeAudioPrepAudioData(enable, param) {
      return ZegoExpressEngineImpl.getInstance().enableBeforeAudioPrepAudioData(enable, param);
    }
    /**
     * 开启远端拉流自定义音频处理。
     *
     * 支持版本：1.13.0 及以上。
     * 详情描述：开启远端拉流自定义音频处理，开发者可以通过 [onProcessRemoteAudioData] 收到远端拉流的音频帧，并且可以对音频数据进行修改。
     * 业务场景：如果开发者想在拉取远端音频数据渲染前，通过自定义处理实现特殊功能（例如变声、美声等）时。
     * 调用时机：需要在 [startPublishingStream]、 [startPlayingStream]、 [startPreview]、 [createMediaPlayer]、 [createAudioEffectPlayer] 和 [createRealTimeSequentialDataManager] 之前调用才有效。
     * 使用限制：无。
     *
     * @param enable 是否开启远端拉流自定义音频处理。
     * @param config 自定义音频处理配置。
     */
    enableCustomAudioRemoteProcessing(enable, config) {
      return ZegoExpressEngineImpl.getInstance().enableCustomAudioRemoteProcessing(enable, config);
    }
    /**
     * 开启 SDK 播放的音频数据的自定义音频处理。
     *
     * 支持版本：1.13.0 及以上。
     * 详情描述：开启 SDK 播放的音频数据的自定义音频处理，开发者可以通过 [onProcessPlaybackAudioData] 收到 SDK 全部要播放的音频混合后的数据的音频帧，并且可以对音频数据进行修改。
     * 业务场景：如果开发者想在采集音频数据后，通过自定义处理实现特殊功能（例如变声、美声等）时。
     * 调用时机：需要在 [startPublishingStream]、 [startPlayingStream]、 [startPreview]、 [createMediaPlayer]、 [createAudioEffectPlayer] 和 [createRealTimeSequentialDataManager] 之前调用才有效。
     * 使用限制：无。
     *
     * @param enable 是否开启 SDK 播放音频数据自定义音频处理。
     * @param config 自定义音频处理配置。
     */
    enableCustomAudioPlaybackProcessing(enable, config) {
      return ZegoExpressEngineImpl.getInstance().enableCustomAudioPlaybackProcessing(enable, config);
    }
    /**
     * 开始屏幕采集，仅限 app 应用内录屏。
     *
     * 支持版本：3.1.0 及以上。
     * 详情描述：开始屏幕采集。
     * 调用时机：在调用 [setVideoSource]、[setAudioSource] 函数设置采集源 为 `ScreenCapture` 后。
     * 使用限制：仅对 iOS 系统生效。
     *
     * @param config 屏幕采集参数配置。
     */
    startScreenCaptureInApp(config) {
      return ZegoExpressEngineImpl.getInstance().startScreenCaptureInApp(config);
    }
    /**
     * 开始屏幕采集。
     *
     * 支持版本：3.1.0 及以上。
     * 详情描述：开始屏幕采集。
     * 调用时机：在调用 [setVideoSource]、[setAudioSource] 函数设置采集源 为 `ScreenCapture` 后。
     *
     * @param config 屏幕采集参数配置。
     */
    startScreenCapture(config) {
      return ZegoExpressEngineImpl.getInstance().startScreenCapture(config);
    }
    /**
     * 停止屏幕采集。
     *
     * 支持版本：3.1.0 及以上。
     * 详情描述：停止屏幕采集。
     */
    stopScreenCapture() {
      return ZegoExpressEngineImpl.getInstance().stopScreenCapture();
    }
    /**
     * 更新屏幕采集参数配置。
     *
     * 支持版本：3.1.0 及以上。
     * 详情描述：更新屏幕采集参数配置。
     * 调用时机：在调用 [startScreenCapture] 开始采集后。
     * 使用限制：仅对 iOS 系统生效。仅适用于 iOS 12.0 或更高版本。
     *
     * @param config 屏幕采集参数配置。
     */
    updateScreenCaptureConfig(config) {
      return ZegoExpressEngineImpl.getInstance().updateScreenCaptureConfig(config);
    }
    /**
     * 【已废弃】创建 ZegoExpressEngine 单例对象并初始化 SDK。此函数在 2.14.0 版本及以上已废弃，请使用不带 [isTestEnv] 参数的同名函数代替。请参考 [测试环境废弃说明](/real-time-voice-android/introduction/abandon-test-environment)
     *
     * 支持版本：1.1.0 ~ 2.13.1，此函数在 2.14.0 版本及以上已废弃，请使用不带 [isTestEnv] 参数的同名函数代替。
     * 详情描述：创建 ZegoExpressEngine 单例对象并初始化 SDK。
     * 调用时机：SDK 其他实例方法调用之前。
     * 使用限制：无。
     * 注意事项：SDK 只支持创建一个实例，如需重复调用 [createEngine] ，则需在第二次调用 [createEngine] 前先调用 [destroyEngine] 函数销毁引擎，否则再次调用此函数返回的都是上次创建的对象。
     *
     * @deprecated 此函数在 2.14.0 版本及以上已废弃，请使用不带 [isTestEnv] 参数的同名函数代替。
     * @param appID ZEGO 为开发者签发的应用 ID，请从 ZEGO 管理控制台 https://console-express.zego.im 申请。appID 取值范围 0~4294967295。
     * @param appSign 每个 AppID 对应的应用签名，请从 ZEGO 管理控制台申请。该参数为包含 64 个字符的字符串，字符取值范围：'0' ~ '9', 'a' ~ 'z'。例："9dc9a25bh2f2137446897071c8c033fa33b91c3dd2a85e0c000ae82c0dad3"。2.17.0 及以上版本 appSign 允许传空或者不传。如果传空或者不传，则必须在调用 [loginRoom] 接口登录房间时将 token 填入 [ZegoRoomConfig] 参数中，用于鉴权。token 的生成方式请参考 [使用 Token 鉴权](/real-time-video-android-java/communication/using-token-authentication) 。
     * @param isTestEnv 【已废弃】为提供更便捷、更标准的服务，ZEGO 已统一环境概念，2021-11-16 之后，不再有正式环境/测试环境之分，2021-11-16 及之前在 ZEGO 控制台 创建项目的用户，可参考 [测试环境废弃说明](/real-time-voice-android/introduction/abandon-test-environment) 进行 SDK 升级和调整相关代码。
     * @param scenario 房间场景，SDK 会针对指定的场景的做一些音视频配置优化以达成在此场景下最优的效果。指定场景后，开发者可以使用 [setRoomScenario] 来实现在不销毁引擎 [destroyEngine] 的前提下切换其他场景。指定场景后，开发者可以调用其他 API 来继续调整音视频配置。各个场景之间的差异以及如何选择合适的场景请参考 https://doc-zh.zego.im/real-time-video-ios-oc/quick-start/scenario-based-audio-video-configuration
     * @return 引擎单例对象
     */
    static createEngine(appID, appSign, isTestEnv, scenario) {
      return ZegoExpressEngineImpl.createEngine(appID, appSign, isTestEnv, scenario);
    }
  };
  let ZegoExpressEngine;
  ZegoExpressEngine = ZegoExpressEngine$2;
  const ZegoExpressEngine$1 = ZegoExpressEngine;
  let zegoEngine = null;
  let agentPlaying = false;
  const _sfc_main$f = {
    data() {
      return {
        characterId: "",
        character: null,
        callId: "",
        rtc: null,
        roomId: "",
        agentStreamId: "",
        userStreamId: "",
        state: "connecting",
        seconds: 0,
        timer: null,
        ending: false,
        muted: false,
        speaker: true,
        bars: [
          {
            height: 30,
            delay: 0
          },
          {
            height: 55,
            delay: 0.1
          },
          {
            height: 78,
            delay: 0.2
          },
          {
            height: 45,
            delay: 0.15
          },
          {
            height: 86,
            delay: 0.05
          },
          {
            height: 58,
            delay: 0.25
          },
          {
            height: 34,
            delay: 0.35
          }
        ]
      };
    },
    computed: {
      duration() {
        return formatDuration(this.seconds);
      },
      stateText() {
        if (this.state === "connected")
          return "通话中...";
        if (this.state === "ended")
          return "通话已结束";
        if (this.state === "failed")
          return "连接失败";
        return "正在接通...";
      },
      watermark() {
        return this.character && this.character.watermark || "内容由 AI 生成";
      }
    },
    onLoad(options = {}) {
      this.characterId = String(options.id || options.characterId || "");
      if (!this.characterId) {
        uni.showToast({
          title: "缺少角色 ID",
          icon: "none"
        });
        return;
      }
      this.loadCharacter();
      this.beginCall();
    },
    onUnload() {
      this.clearTimer();
      if (this.ending)
        return;
      this.ending = true;
      this.cleanupRtc();
      if (this.callId) {
        endAiCall({
          id: this.characterId,
          callId: this.callId,
          duration: this.seconds
        }).catch(() => {
        });
      }
    },
    methods: {
      loadCharacter() {
        getAiCharacter({
          id: this.characterId
        }).then((res) => {
          this.character = res;
        }).catch(() => {
        });
      },
      async beginCall() {
        try {
          const res = await startAiCall({
            id: this.characterId,
            zimUserId: getZimUser().userID
          });
          this.callId = res && res.callId || "";
          if (this.ending) {
            if (this.callId) {
              endAiCall({
                id: this.characterId,
                callId: this.callId,
                duration: 0
              }).catch(() => {
              });
            }
            return;
          }
          if (!res || !res.rtc) {
            if (res && res.mock) {
              this.state = "connected";
              if (!this.timer)
                this.startTimer();
              uni.showToast({
                title: "当前为模拟通话",
                icon: "none"
              });
              return;
            }
            throw new Error("后端未返回即构房间信息");
          }
          this.rtc = res.rtc;
          this.roomId = res.rtc.roomId;
          this.agentStreamId = res.rtc.agentStreamId;
          this.userStreamId = res.rtc.userStreamId;
          await this.connectRtc(res.rtc);
          if (this.ending) {
            await this.cleanupRtc();
            return;
          }
          this.state = "connected";
          if (!this.timer)
            this.startTimer();
        } catch (err) {
          formatAppLog("error", "at pages/community/ai-call.vue:213", "[ai-call] start call failed", err);
          this.state = "failed";
          this.clearTimer();
          uni.showToast({
            title: err && err.message || "通话连接失败",
            icon: "none",
            duration: 2500
          });
          await this.cleanupRtc();
          if (this.callId) {
            endAiCall({
              id: this.characterId,
              callId: this.callId,
              duration: 0
            }).catch(() => {
            });
          }
          setTimeout(() => {
            if (this.ending)
              return;
            this.ending = true;
            this.goBack();
          }, 1800);
        }
      },
      async connectRtc(rtc) {
        zegoEngine = await ZegoExpressEngine$1.createEngineWithProfile({
          appID: rtc.appId,
          scenario: 7
        });
        try {
          await zegoEngine.enableCamera(false);
        } catch (e) {
        }
        zegoEngine.on("roomStateUpdate", (roomID, state, errorCode) => {
          if (state === 2 || state === "CONNECTED" || state === "LOGINED") {
            this.state = "connected";
            if (!this.timer)
              this.startTimer();
          }
          if (errorCode)
            formatAppLog("warn", "at pages/community/ai-call.vue:258", "[ai-call] roomState error", errorCode);
        });
        zegoEngine.on("roomStreamUpdate", (roomID, updateType, streamList) => {
          const isAdd = updateType === "ADD" || updateType === 0;
          if (!isAdd)
            return;
          (streamList || []).forEach((item) => {
            if (item && item.streamID === rtc.agentStreamId) {
              this.playAgentStream(rtc.agentStreamId);
            }
          });
        });
        await zegoEngine.loginRoom(rtc.roomId, {
          userID: String(rtc.userId),
          userName: "社区用户"
        }, {
          token: rtc.token
        });
        await zegoEngine.startPublishingStream(rtc.userStreamId);
        try {
          zegoEngine.muteMicrophone(this.muted);
        } catch (e) {
        }
        try {
          zegoEngine.muteSpeaker(!this.speaker);
        } catch (e) {
        }
        try {
          zegoEngine.setAudioRouteToSpeaker(true);
        } catch (e) {
        }
        try {
          zegoEngine.startSoundLevelMonitor(200);
        } catch (e) {
        }
        await this.playAgentStream(rtc.agentStreamId);
        setTimeout(() => this.playAgentStream(rtc.agentStreamId), 2e3);
      },
      async playAgentStream(streamId) {
        if (!zegoEngine || !streamId || agentPlaying)
          return;
        try {
          await zegoEngine.startPlayingStream(streamId);
          agentPlaying = true;
          try {
            zegoEngine.muteSpeaker(!this.speaker);
          } catch (e) {
          }
        } catch (e) {
          formatAppLog("warn", "at pages/community/ai-call.vue:304", "[ai-call] startPlayingStream retry", e && e.message);
        }
      },
      async cleanupRtc() {
        const engine2 = zegoEngine;
        zegoEngine = null;
        const wasPlaying = agentPlaying;
        agentPlaying = false;
        if (!engine2)
          return;
        try {
          if (engine2.stopSoundLevelMonitor)
            engine2.stopSoundLevelMonitor();
        } catch (e) {
        }
        if (wasPlaying && this.agentStreamId) {
          try {
            await engine2.stopPlayingStream(this.agentStreamId);
          } catch (e) {
          }
        }
        try {
          await engine2.stopPublishingStream();
        } catch (e) {
        }
        try {
          await engine2.logoutRoom(this.roomId);
        } catch (e) {
        }
        try {
          ZegoExpressEngine$1.destroyEngine();
        } catch (e) {
        }
      },
      startTimer() {
        this.clearTimer();
        this.seconds = 0;
        this.timer = setInterval(() => {
          if (this.state !== "connected")
            return;
          this.seconds += 1;
        }, 1e3);
      },
      clearTimer() {
        if (this.timer) {
          clearInterval(this.timer);
          this.timer = null;
        }
      },
      toggleMute() {
        this.muted = !this.muted;
        if (zegoEngine && zegoEngine.muteMicrophone) {
          try {
            zegoEngine.muteMicrophone(this.muted);
          } catch (e) {
          }
        }
      },
      toggleSpeaker() {
        this.speaker = !this.speaker;
        if (zegoEngine && zegoEngine.muteSpeaker) {
          try {
            zegoEngine.muteSpeaker(!this.speaker);
            if (zegoEngine.setAudioRouteToSpeaker)
              zegoEngine.setAudioRouteToSpeaker(this.speaker);
          } catch (e) {
          }
        }
      },
      async hangup() {
        if (this.ending)
          return;
        this.ending = true;
        this.state = "ended";
        this.clearTimer();
        await this.cleanupRtc();
        if (this.callId) {
          try {
            await endAiCall({
              id: this.characterId,
              callId: this.callId,
              duration: this.seconds
            });
          } catch (e) {
          }
        }
        setTimeout(() => {
          this.goBack();
        }, 300);
      },
      onBack() {
        this.hangup();
      },
      goBack() {
        const pages = getCurrentPages();
        if (pages && pages.length > 1) {
          uni.navigateBack({
            delta: 1
          });
          return;
        }
        uni.reLaunch({
          url: "/pages/community/community"
        });
      }
    }
  };
  function _sfc_render$e(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      $data.character ? (vue.openBlock(), vue.createElementBlock("image", {
        key: 0,
        class: "page-bg",
        src: $data.character.cover,
        mode: "aspectFill"
      }, null, 8, ["src"])) : vue.createCommentVNode("v-if", true),
      vue.createElementVNode("view", { class: "page-shade" }),
      vue.createElementVNode("view", { class: "status-bar" }),
      vue.createElementVNode("view", { class: "nav" }, [
        vue.createElementVNode("view", {
          class: "back",
          "hover-class": "hover-dim",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.onBack && $options.onBack(...args))
        }, [
          vue.createElementVNode("view", { class: "back-arrow" })
        ]),
        vue.createElementVNode("view", { class: "nav-center" }, [
          vue.createElementVNode(
            "text",
            { class: "nav-name" },
            vue.toDisplayString($data.character ? $data.character.name : ""),
            1
            /* TEXT */
          )
        ]),
        vue.createElementVNode(
          "text",
          { class: "nav-mark" },
          vue.toDisplayString($options.watermark),
          1
          /* TEXT */
        )
      ]),
      vue.createElementVNode("view", { class: "call-meta" }, [
        vue.createElementVNode(
          "view",
          {
            class: vue.normalizeClass(["meta-dot", $data.state])
          },
          null,
          2
          /* CLASS */
        ),
        vue.createElementVNode(
          "text",
          { class: "meta-text" },
          vue.toDisplayString($data.state === "connected" ? "通话时长 " + $options.duration : $data.state === "failed" ? "连接失败" : "正在接通…"),
          1
          /* TEXT */
        )
      ]),
      vue.createElementVNode(
        "view",
        {
          class: vue.normalizeClass(["wave-box", { active: $data.state === "connected" }])
        },
        [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.bars, (bar, index) => {
              return vue.openBlock(), vue.createElementBlock(
                "view",
                {
                  key: index,
                  class: "wave-bar",
                  style: vue.normalizeStyle({ height: bar.height + "%", animationDelay: bar.delay + "s" })
                },
                null,
                4
                /* STYLE */
              );
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ],
        2
        /* CLASS */
      ),
      vue.createElementVNode(
        "text",
        { class: "state-text" },
        vue.toDisplayString($options.stateText),
        1
        /* TEXT */
      ),
      vue.createElementVNode("view", { class: "controls" }, [
        vue.createElementVNode("view", {
          class: "ctrl",
          "hover-class": "hover-dim",
          onClick: _cache[1] || (_cache[1] = (...args) => $options.toggleMute && $options.toggleMute(...args))
        }, [
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["mic", { muted: $data.muted }])
            },
            null,
            2
            /* CLASS */
          )
        ]),
        vue.createElementVNode("view", {
          class: "hangup",
          "hover-class": "hangup-hover",
          onClick: _cache[2] || (_cache[2] = (...args) => $options.hangup && $options.hangup(...args))
        }, [
          vue.createElementVNode("image", {
            class: "hangup-icon",
            src: _imports_0$4,
            mode: "aspectFit"
          })
        ]),
        vue.createElementVNode(
          "view",
          {
            class: vue.normalizeClass(["ctrl", { off: !$data.speaker }]),
            "hover-class": "hover-dim",
            onClick: _cache[3] || (_cache[3] = (...args) => $options.toggleSpeaker && $options.toggleSpeaker(...args))
          },
          [
            vue.createElementVNode("image", {
              class: "speaker-icon",
              src: _imports_1$3,
              mode: "aspectFit"
            })
          ],
          2
          /* CLASS */
        )
      ]),
      vue.createElementVNode("view", { class: "home-bar" }),
      !$data.character ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 1,
        class: "loading"
      }, [
        vue.createElementVNode("text", { class: "loading-text" }, "正在接通…")
      ])) : vue.createCommentVNode("v-if", true)
    ]);
  }
  const PagesCommunityAiCall = /* @__PURE__ */ _export_sfc(_sfc_main$f, [["render", _sfc_render$e], ["__scopeId", "data-v-47c4bdeb"], ["__file", "D:/jqm-uni-app/jqm_app/pages/community/ai-call.vue"]]);
  const _imports_0$3 = "/static/community/profile_star_divider.png";
  const _imports_1$2 = "/static/community/icon_author.png";
  const _imports_2 = "/static/community/icon_voice.png";
  const _imports_3 = "/static/community/icon_setting.png";
  const _imports_4 = "/static/community/icon_quote.png";
  const _imports_5 = "/static/community/profile_setting_header.png";
  const DEFAULT_THEME = "#667F9F";
  const _sfc_main$e = {
    data() {
      return {
        characterId: "",
        character: null,
        loading: true,
        settingVisible: false,
        themeColor: DEFAULT_THEME,
        canvasSize: 32
      };
    },
    computed: {
      displayName() {
        const name2 = this.character && this.character.name || "";
        return name2.replace(/[（(].*$/, "").trim() || name2;
      },
      creatorName() {
        return this.character && this.character.creator && this.character.creator.name || "官方";
      },
      settingText() {
        if (!this.character)
          return "";
        return this.character.setting || this.character.intro || "";
      },
      panelStyle() {
        const color = this.themeColor;
        return {
          background: `linear-gradient(180deg, ${this.hexToRgba(color, 0)} 0rpx, ${this.hexToRgba(color, 0.55)} 60rpx, ${this.hexToRgba(color, 0.92)} 140rpx, ${this.hexToRgba(color, 1)} 200rpx, ${this.hexToRgba(color, 1)} 100%)`
        };
      },
      coverShadeStyle() {
        const color = this.themeColor;
        return {
          background: `linear-gradient(180deg, rgba(4, 8, 14, 0.28) 0%, rgba(4, 8, 14, 0) 42%, ${this.hexToRgba(color, 0.96)} 100%)`
        };
      },
      modalStyle() {
        const color = this.themeColor;
        return {
          background: `linear-gradient(180deg, ${this.hexToRgba(color, 0.72)} 0%, rgba(12, 20, 34, 0.96) 38%, rgba(10, 16, 28, 0.99) 100%)`
        };
      },
      modalTintStyle() {
        const color = this.themeColor;
        return {
          background: `linear-gradient(180deg, ${this.hexToRgba(color, 0.3)} 0%, ${this.hexToRgba(color, 0.12)} 70%, rgba(14, 21, 34, 0) 100%)`
        };
      },
      modalFadeStyle() {
        this.themeColor;
        return {
          background: `linear-gradient(180deg, rgba(12, 20, 34, 0) 0%, rgba(12, 20, 34, 0.92) 100%)`
        };
      }
    },
    onLoad(options = {}) {
      this.characterId = String(options.id || options.characterId || "");
      if (!this.characterId) {
        uni.showToast({
          title: "缺少角色 ID",
          icon: "none"
        });
        this.loading = false;
        return;
      }
      this.loadCharacter();
    },
    methods: {
      loadCharacter() {
        getAiCharacter({
          id: this.characterId
        }).then((res) => {
          this.character = res;
          this.themeColor = DEFAULT_THEME;
          this.$nextTick(() => {
            this.extractThemeColor(res && res.cover);
          });
        }).catch((err) => {
          uni.showToast({
            title: err && err.message || "角色加载失败",
            icon: "none"
          });
        }).then(() => {
          this.loading = false;
        });
      },
      extractThemeColor(src) {
        if (!src)
          return;
        uni.getImageInfo({
          src,
          success: (info) => {
            this.drawThemeCanvas(info.path || src);
          },
          fail: () => {
          }
        });
      },
      drawThemeCanvas(path) {
        const size = this.canvasSize;
        const ctx = uni.createCanvasContext("themeCanvas", this);
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(path, 0, 0, size, size);
        ctx.draw(false, () => {
          setTimeout(() => {
            uni.canvasGetImageData({
              canvasId: "themeCanvas",
              x: 0,
              y: 0,
              width: size,
              height: size,
              success: (res) => {
                const color = this.pickThemeColor(res.data);
                if (color)
                  this.themeColor = color;
              },
              fail: () => {
              }
            }, this);
          }, 60);
        });
      },
      pickThemeColor(data) {
        if (!data || !data.length)
          return "";
        const size = this.canvasSize;
        const analyze = (borderOnly) => {
          const buckets = /* @__PURE__ */ new Map();
          let fallbackR = 0;
          let fallbackG = 0;
          let fallbackB = 0;
          let fallbackCount = 0;
          for (let i = 0; i < data.length; i += 4) {
            const index = i / 4;
            const x = index % size;
            const y = Math.floor(index / size);
            if (borderOnly && !(x < 6 || x >= size - 6 || y < 6 || y >= size - 6)) {
              continue;
            }
            const alpha = data[i + 3];
            if (alpha < 200)
              continue;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            if (luminance < 50 || luminance > 240)
              continue;
            fallbackR += r;
            fallbackG += g;
            fallbackB += b;
            fallbackCount += 1;
            const key = (r >> 4) + "," + (g >> 4) + "," + (b >> 4);
            let bucket = buckets.get(key);
            if (!bucket) {
              bucket = {
                r: 0,
                g: 0,
                b: 0,
                count: 0
              };
              buckets.set(key, bucket);
            }
            bucket.r += r;
            bucket.g += g;
            bucket.b += b;
            bucket.count += 1;
          }
          let best = null;
          let bestScore = 0;
          buckets.forEach((bucket) => {
            const r = bucket.r / bucket.count;
            const g = bucket.g / bucket.count;
            const b = bucket.b / bucket.count;
            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            const saturation2 = max === 0 ? 0 : (max - min) / max;
            const score = bucket.count * (1 + saturation2 * 1.8);
            if (score > bestScore) {
              bestScore = score;
              best = {
                r,
                g,
                b
              };
            }
          });
          if (!best && fallbackCount > 0) {
            best = {
              r: fallbackR / fallbackCount,
              g: fallbackG / fallbackCount,
              b: fallbackB / fallbackCount
            };
          }
          return best;
        };
        let color = analyze(true);
        if (!color)
          color = analyze(false);
        if (!color)
          return "";
        const hsl = this.rgbToHsl(color.r, color.g, color.b);
        const saturation = Math.min(0.48, Math.max(0.14, hsl[1] * 1.12));
        const lightness = Math.min(0.62, Math.max(0.3, hsl[2] + 0.08));
        return this.hslToHex(hsl[0], saturation, lightness);
      },
      rgbToHsl(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h = 0;
        let s = 0;
        const l = (max + min) / 2;
        if (max !== min) {
          const d = max - min;
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
          switch (max) {
            case r:
              h = (g - b) / d + (g < b ? 6 : 0);
              break;
            case g:
              h = (b - r) / d + 2;
              break;
            default:
              h = (r - g) / d + 4;
              break;
          }
          h /= 6;
        }
        return [h, s, l];
      },
      hslToHex(h, s, l) {
        const hue2rgb = (p, q, t) => {
          if (t < 0)
            t += 1;
          if (t > 1)
            t -= 1;
          if (t < 1 / 6)
            return p + (q - p) * 6 * t;
          if (t < 1 / 2)
            return q;
          if (t < 2 / 3)
            return p + (q - p) * (2 / 3 - t) * 6;
          return p;
        };
        let r;
        let g;
        let b;
        if (s === 0) {
          r = g = b = l;
        } else {
          const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
          const p = 2 * l - q;
          r = hue2rgb(p, q, h + 1 / 3);
          g = hue2rgb(p, q, h);
          b = hue2rgb(p, q, h - 1 / 3);
        }
        const toHex = (value) => {
          const hex = Math.round(value * 255).toString(16);
          return hex.length === 1 ? "0" + hex : hex;
        };
        return "#" + toHex(r) + toHex(g) + toHex(b);
      },
      hexToRgba(hex, alpha) {
        let value = String(hex || "").replace("#", "");
        if (value.length === 3) {
          value = value.split("").map((item) => item + item).join("");
        }
        if (!/^[0-9A-Fa-f]{6}$/.test(value)) {
          value = DEFAULT_THEME.replace("#", "");
        }
        const number = parseInt(value, 16);
        return `rgba(${number >> 16 & 255}, ${number >> 8 & 255}, ${number & 255}, ${alpha})`;
      },
      openSetting() {
        if (!this.settingText) {
          uni.showToast({
            title: "暂无角色设定",
            icon: "none"
          });
          return;
        }
        this.settingVisible = true;
      },
      closeSetting() {
        this.settingVisible = false;
      },
      onCreatorTap() {
        uni.showToast({
          title: "作者主页开发中",
          icon: "none"
        });
      },
      onMore() {
        uni.showActionSheet({
          itemList: ["分享角色", "举报"],
          success: () => {
            uni.showToast({
              title: "功能开发中",
              icon: "none"
            });
          }
        });
      },
      goBack() {
        const pages = getCurrentPages();
        if (pages && pages.length > 1) {
          uni.navigateBack({
            delta: 1
          });
          return;
        }
        uni.reLaunch({
          url: "/pages/community/community"
        });
      }
    }
  };
  function _sfc_render$d(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock(
      "view",
      {
        class: "page",
        style: vue.normalizeStyle({ backgroundColor: $data.themeColor })
      },
      [
        vue.createElementVNode(
          "view",
          {
            class: "cover-wrap",
            style: vue.normalizeStyle({ backgroundColor: $data.themeColor })
          },
          [
            $data.character ? (vue.openBlock(), vue.createElementBlock("view", {
              key: 0,
              class: "cover-mask"
            }, [
              vue.createElementVNode("image", {
                class: "cover",
                src: $data.character.cover,
                mode: "top"
              }, null, 8, ["src"])
            ])) : vue.createCommentVNode("v-if", true),
            vue.createElementVNode(
              "view",
              {
                class: "cover-shade",
                style: vue.normalizeStyle($options.coverShadeStyle)
              },
              null,
              4
              /* STYLE */
            )
          ],
          4
          /* STYLE */
        ),
        vue.createElementVNode("view", { class: "nav" }, [
          vue.createElementVNode("view", {
            class: "nav-left",
            "hover-class": "hover-dim",
            onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
          }, [
            vue.createElementVNode("view", { class: "back-arrow" }),
            vue.createElementVNode("text", { class: "nav-title" }, "角色介绍")
          ]),
          vue.createElementVNode("view", {
            class: "more",
            "hover-class": "hover-dim",
            onClick: _cache[1] || (_cache[1] = (...args) => $options.onMore && $options.onMore(...args))
          }, [
            vue.createElementVNode("view", { class: "dot" }),
            vue.createElementVNode("view", { class: "dot" }),
            vue.createElementVNode("view", { class: "dot" })
          ])
        ]),
        $data.character ? (vue.openBlock(), vue.createElementBlock(
          "view",
          {
            key: 0,
            class: "content",
            style: vue.normalizeStyle($options.panelStyle)
          },
          [
            vue.createElementVNode("view", { class: "hero" }, [
              vue.createElementVNode("view", { class: "hero-line" }),
              vue.createElementVNode(
                "text",
                { class: "hero-name" },
                vue.toDisplayString($options.displayName),
                1
                /* TEXT */
              ),
              vue.createElementVNode("view", { class: "hero-line" })
            ]),
            vue.createElementVNode("image", {
              class: "hero-star",
              src: _imports_0$3,
              mode: "scaleToFill"
            }),
            vue.createElementVNode("view", { class: "info-list" }, [
              vue.createElementVNode("view", { class: "info-row" }, [
                vue.createElementVNode("image", {
                  class: "info-icon",
                  src: _imports_1$2,
                  mode: "aspectFit"
                }),
                vue.createElementVNode("text", { class: "info-label" }, "原创作者"),
                vue.createElementVNode("view", { class: "info-divider" }),
                vue.createElementVNode(
                  "text",
                  {
                    class: "info-value creator",
                    onClick: _cache[2] || (_cache[2] = (...args) => $options.onCreatorTap && $options.onCreatorTap(...args))
                  },
                  vue.toDisplayString($options.creatorName),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode("view", { class: "info-row" }, [
                vue.createElementVNode("image", {
                  class: "info-icon",
                  src: _imports_2,
                  mode: "aspectFit"
                }),
                vue.createElementVNode("text", { class: "info-label" }, "角色音色"),
                vue.createElementVNode("view", { class: "info-divider" }),
                vue.createElementVNode(
                  "text",
                  { class: "info-value" },
                  vue.toDisplayString($data.character.voice || "暂无音色说明"),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode("view", { class: "info-row" }, [
                vue.createElementVNode("image", {
                  class: "info-icon",
                  src: _imports_3,
                  mode: "aspectFit"
                }),
                vue.createElementVNode("text", { class: "info-label" }, "设定"),
                vue.createElementVNode("view", { class: "info-divider" }),
                vue.createElementVNode(
                  "text",
                  { class: "info-value clamp-4" },
                  vue.toDisplayString($options.settingText),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode("view", { class: "info-row" }, [
                vue.createElementVNode("image", {
                  class: "info-icon",
                  src: _imports_4,
                  mode: "aspectFit"
                }),
                vue.createElementVNode("text", { class: "info-label" }, "开场白"),
                vue.createElementVNode("view", { class: "info-divider" }),
                vue.createElementVNode(
                  "text",
                  { class: "info-value clamp-4" },
                  vue.toDisplayString($data.character.opening || "暂无开场白"),
                  1
                  /* TEXT */
                )
              ])
            ]),
            $options.settingText ? (vue.openBlock(), vue.createElementBlock("view", {
              key: 0,
              class: "view-setting",
              "hover-class": "hover-dim",
              onClick: _cache[3] || (_cache[3] = (...args) => $options.openSetting && $options.openSetting(...args))
            }, [
              vue.createElementVNode("text", { class: "view-setting-text" }, "查看设定"),
              vue.createElementVNode("text", { class: "view-setting-arrow" }, "›")
            ])) : vue.createCommentVNode("v-if", true)
          ],
          4
          /* STYLE */
        )) : (vue.openBlock(), vue.createElementBlock("view", {
          key: 1,
          class: "loading"
        }, [
          vue.createElementVNode(
            "text",
            { class: "loading-text" },
            vue.toDisplayString($data.loading ? "加载中…" : "角色不存在"),
            1
            /* TEXT */
          )
        ])),
        vue.createElementVNode(
          "canvas",
          {
            "canvas-id": "themeCanvas",
            class: "theme-canvas",
            style: vue.normalizeStyle({ width: $data.canvasSize + "px", height: $data.canvasSize + "px" })
          },
          null,
          4
          /* STYLE */
        ),
        $data.settingVisible ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 2,
          class: "modal-mask",
          onClick: _cache[6] || (_cache[6] = (...args) => $options.closeSetting && $options.closeSetting(...args))
        }, [
          vue.createElementVNode(
            "view",
            {
              class: "modal",
              style: vue.normalizeStyle($options.modalStyle),
              onClick: _cache[5] || (_cache[5] = vue.withModifiers(() => {
              }, ["stop"]))
            },
            [
              vue.createElementVNode("image", {
                class: "modal-header",
                src: _imports_5,
                mode: "scaleToFill"
              }),
              vue.createElementVNode(
                "view",
                {
                  class: "modal-header-tint",
                  style: vue.normalizeStyle($options.modalTintStyle)
                },
                null,
                4
                /* STYLE */
              ),
              vue.createElementVNode(
                "view",
                {
                  class: "modal-header-fade",
                  style: vue.normalizeStyle($options.modalFadeStyle)
                },
                null,
                4
                /* STYLE */
              ),
              vue.createElementVNode("view", {
                class: "modal-close",
                "hover-class": "hover-dim",
                onClick: _cache[4] || (_cache[4] = (...args) => $options.closeSetting && $options.closeSetting(...args))
              }, [
                vue.createElementVNode("text", { class: "modal-close-text" }, "×")
              ]),
              vue.createElementVNode("view", { class: "modal-body" }, [
                vue.createElementVNode(
                  "text",
                  { class: "modal-text" },
                  vue.toDisplayString($options.settingText),
                  1
                  /* TEXT */
                )
              ])
            ],
            4
            /* STYLE */
          )
        ])) : vue.createCommentVNode("v-if", true)
      ],
      4
      /* STYLE */
    );
  }
  const PagesCommunityAiProfile = /* @__PURE__ */ _export_sfc(_sfc_main$e, [["render", _sfc_render$d], ["__scopeId", "data-v-4ad13057"], ["__file", "D:/jqm-uni-app/jqm_app/pages/community/ai-profile.vue"]]);
  const _sfc_main$d = {
    name: "communityCard",
    props: {
      item: {
        type: Object,
        required: true
      }
    },
    emits: ["click", "like"]
  };
  function _sfc_render$c(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", {
      class: "card",
      onClick: _cache[1] || (_cache[1] = ($event) => _ctx.$emit("click", $props.item))
    }, [
      vue.createElementVNode("view", { class: "card-cover" }, [
        vue.createElementVNode("image", {
          class: "cover-img",
          src: $props.item.cover,
          mode: "aspectFill"
        }, null, 8, ["src"]),
        $props.item.badge === "play" ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "badge badge-play"
        }, [
          vue.createElementVNode("text", { class: "badge-icon" }, "▶")
        ])) : $props.item.badge === "camera" ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 1,
          class: "badge badge-camera"
        }, [
          vue.createElementVNode("text", { class: "badge-icon" }, "📷")
        ])) : $props.item.badge === "ai" ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 2,
          class: "badge badge-ai"
        }, [
          vue.createElementVNode("text", null, "AI")
        ])) : vue.createCommentVNode("v-if", true)
      ]),
      vue.createElementVNode("view", { class: "card-body" }, [
        vue.createElementVNode(
          "text",
          { class: "card-title" },
          vue.toDisplayString($props.item.title),
          1
          /* TEXT */
        ),
        vue.createElementVNode("view", { class: "card-footer" }, [
          vue.createElementVNode("view", { class: "author" }, [
            vue.createElementVNode("image", {
              class: "author-avatar",
              src: $props.item.avatar,
              mode: "aspectFill"
            }, null, 8, ["src"]),
            vue.createElementVNode(
              "text",
              { class: "author-name" },
              vue.toDisplayString($props.item.name),
              1
              /* TEXT */
            )
          ]),
          vue.createElementVNode("view", {
            class: "like",
            onClick: _cache[0] || (_cache[0] = vue.withModifiers(($event) => _ctx.$emit("like", $props.item), ["stop"]))
          }, [
            vue.createElementVNode(
              "text",
              {
                class: vue.normalizeClass(["like-icon", { liked: $props.item.liked }])
              },
              vue.toDisplayString($props.item.liked ? "❤" : "♡"),
              3
              /* TEXT, CLASS */
            ),
            vue.createElementVNode(
              "text",
              { class: "like-num" },
              vue.toDisplayString($props.item.likes),
              1
              /* TEXT */
            )
          ])
        ])
      ])
    ]);
  }
  const communityCard = /* @__PURE__ */ _export_sfc(_sfc_main$d, [["render", _sfc_render$c], ["__scopeId", "data-v-1460a353"], ["__file", "D:/jqm-uni-app/jqm_app/pages/component/community-card.vue"]]);
  const SVG_EDIT = "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3z'/></svg>";
  const SVG_GEAR = "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#ffffff' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='3'/><path d='M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.64 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.01A1.7 1.7 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.01A1.7 1.7 0 0 0 20.91 10H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z'/></svg>";
  const SVG_CHECK = "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><circle cx='12' cy='12' r='12' fill='#f7c948'/><path d='M7 12.5l3.2 3.2L17 9' fill='none' stroke='#000000' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/></svg>";
  const SVG_HEART = "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='#f7c948'><path d='M12 21s-7.5-4.6-10-9.3C.6 8.6 2.6 5 6.2 5c2 0 3.4 1.1 4.2 2.4h3.2C14.4 6.1 15.8 5 17.8 5c3.6 0 5.6 3.6 4.2 6.7C19.5 16.4 12 21 12 21z' transform='scale(0.92) translate(1,0.5)'/></svg>";
  const SVG_BELL = "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#0b0b0c' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6'/><path d='M10.3 19a2 2 0 0 0 3.4 0'/></svg>";
  const toSrc$2 = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  const _sfc_main$c = {
    components: {
      customTabbar: PagesComponentBelowMenu,
      communityCard
    },
    data() {
      return {
        SVG_EDIT,
        SVG_GEAR,
        SVG_CHECK,
        SVG_HEART,
        SVG_BELL,
        tabIndex: 0,
        tabs: ["最近动态", "作品", "收藏"],
        stats: [
          {
            label: "粉丝",
            value: 12
          },
          {
            label: "关注",
            value: 450
          },
          {
            label: "获赞",
            value: 25
          },
          {
            label: "流量",
            value: 25113
          }
        ],
        list: [
          {
            id: 1,
            cover: "/static/sq/1.png",
            avatar: "/static/icon/avatar.png",
            name: "晚风过境",
            title: "我去，太可爱了吧～",
            likes: 16,
            liked: false,
            badge: "play"
          },
          {
            id: 2,
            cover: "/static/sq/2.png",
            avatar: "/static/icon/avatar.png",
            name: "阿听",
            title: "这就是绝美之人吗，推荐给大家哈哈",
            likes: 126,
            liked: false,
            badge: "camera"
          },
          {
            id: 3,
            cover: "/static/sq/3.png",
            avatar: "/static/icon/avatar.png",
            name: "晚风过境",
            title: "随手一拍就是大片，分享今日份心情",
            likes: 89,
            liked: true,
            badge: "ai"
          },
          {
            id: 4,
            cover: "/static/sq/4.png",
            avatar: "/static/icon/avatar.png",
            name: "阿听",
            title: "记录一下吧，今天的夕阳太好看了",
            likes: 42,
            liked: false,
            badge: "play"
          }
        ]
      };
    },
    computed: {
      userInfo() {
        return useUserStore().userInfo;
      },
      nickname() {
        return this.userInfo && this.userInfo.nickname || "美少女战士";
      },
      username() {
        return this.userInfo && this.userInfo.username || "未设置";
      },
      avatar() {
        return this.userInfo && this.userInfo.avatar || "/static/icon/avatar.png";
      },
      columns() {
        const left = [];
        const right = [];
        this.list.forEach((item, index) => {
          index % 2 === 0 ? left.push(item) : right.push(item);
        });
        return [left, right];
      }
    },
    methods: {
      toSrc: toSrc$2,
      switchTab(index) {
        this.tabIndex = index;
      },
      onLike(item) {
        item.liked = !item.liked;
        item.likes += item.liked ? 1 : -1;
      },
      onCardClick(item) {
        formatAppLog("log", "at pages/my/my.vue:199", "点击卡片", item);
      },
      onMenu() {
        formatAppLog("log", "at pages/my/my.vue:202", "点击菜单");
      },
      onEdit() {
        uni.navigateTo({
          url: "/pages/my/profile"
        });
      },
      onSetting() {
        uni.navigateTo({
          url: "/pages/my/settings"
        });
      },
      onAvatar() {
        uni.previewImage({
          urls: [this.avatar]
        });
      },
      onVip() {
        uni.navigateTo({
          url: "/pages/my/vip"
        });
      },
      onCreator() {
        uni.showToast({
          title: "创作中心",
          icon: "none"
        });
      },
      onTabChange(index) {
        if (index === 4)
          return;
        if (index === 2) {
          uni.navigateTo({
            url: "/pages/live/live"
          });
          return;
        }
        getApp().globalData.activeTab = index;
        if (index === 1) {
          uni.reLaunch({
            url: "/pages/community/community"
          });
          return;
        }
        uni.reLaunch({
          url: "/pages/index/index"
        });
      }
    }
  };
  function _sfc_render$b(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_community_card = vue.resolveComponent("community-card");
    const _component_custom_tabbar = vue.resolveComponent("custom-tabbar");
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", { class: "status-bar" }),
      vue.createElementVNode("view", { class: "nav" }, [
        vue.createElementVNode("image", {
          class: "nav-icon",
          src: _imports_0$7,
          mode: "aspectFit",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.onMenu && $options.onMenu(...args))
        }),
        vue.createElementVNode("view", { class: "nav-right" }, [
          vue.createElementVNode("image", {
            class: "nav-icon",
            src: $options.toSrc($data.SVG_EDIT),
            mode: "aspectFit",
            onClick: _cache[1] || (_cache[1] = (...args) => $options.onEdit && $options.onEdit(...args))
          }, null, 8, ["src"]),
          vue.createElementVNode("image", {
            class: "nav-icon",
            src: $options.toSrc($data.SVG_GEAR),
            mode: "aspectFit",
            onClick: _cache[2] || (_cache[2] = (...args) => $options.onSetting && $options.onSetting(...args))
          }, null, 8, ["src"])
        ])
      ]),
      vue.createElementVNode("view", { class: "panel" }, [
        vue.createElementVNode("scroll-view", {
          class: "panel-scroll",
          "scroll-y": ""
        }, [
          vue.createElementVNode("view", { class: "profile" }, [
            vue.createElementVNode("view", {
              class: "avatar-wrap",
              onClick: _cache[3] || (_cache[3] = (...args) => $options.onAvatar && $options.onAvatar(...args))
            }, [
              vue.createElementVNode("image", {
                class: "avatar",
                src: $options.avatar,
                mode: "aspectFill"
              }, null, 8, ["src"]),
              vue.createElementVNode("view", { class: "verify" }, [
                vue.createElementVNode("image", {
                  class: "verify-img",
                  src: $options.toSrc($data.SVG_CHECK),
                  mode: "aspectFit"
                }, null, 8, ["src"])
              ])
            ]),
            vue.createElementVNode(
              "text",
              { class: "nickname" },
              vue.toDisplayString($options.nickname),
              1
              /* TEXT */
            ),
            vue.createElementVNode(
              "text",
              { class: "uid" },
              "@" + vue.toDisplayString($options.username),
              1
              /* TEXT */
            )
          ]),
          vue.createElementVNode("view", { class: "stats" }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($data.stats, (s) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  class: "stat",
                  key: s.label
                }, [
                  vue.createElementVNode(
                    "text",
                    { class: "stat-label" },
                    vue.toDisplayString(s.label),
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode(
                    "text",
                    { class: "stat-num" },
                    vue.toDisplayString(s.value),
                    1
                    /* TEXT */
                  )
                ]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          vue.createElementVNode("view", { class: "actions" }, [
            vue.createElementVNode("view", {
              class: "action action-dark",
              onClick: _cache[4] || (_cache[4] = (...args) => $options.onVip && $options.onVip(...args))
            }, [
              vue.createElementVNode("image", {
                class: "action-ico",
                src: $options.toSrc($data.SVG_HEART),
                mode: "aspectFit"
              }, null, 8, ["src"]),
              vue.createElementVNode("text", { class: "action-txt light" }, "会员中心")
            ]),
            vue.createElementVNode("view", {
              class: "action action-light",
              onClick: _cache[5] || (_cache[5] = (...args) => $options.onCreator && $options.onCreator(...args))
            }, [
              vue.createElementVNode("image", {
                class: "action-ico",
                src: $options.toSrc($data.SVG_BELL),
                mode: "aspectFit"
              }, null, 8, ["src"]),
              vue.createElementVNode("text", { class: "action-txt" }, "创作中心")
            ])
          ]),
          vue.createElementVNode("view", { class: "tabs" }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($data.tabs, (t, i) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  class: vue.normalizeClass(["tab-item", { active: $data.tabIndex === i }]),
                  key: t,
                  onClick: ($event) => $options.switchTab(i)
                }, [
                  vue.createElementVNode(
                    "text",
                    null,
                    vue.toDisplayString(t),
                    1
                    /* TEXT */
                  )
                ], 10, ["onClick"]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          vue.createElementVNode("view", { class: "card-list" }, [
            (vue.openBlock(true), vue.createElementBlock(
              vue.Fragment,
              null,
              vue.renderList($options.columns, (col) => {
                return vue.openBlock(), vue.createElementBlock("view", {
                  class: "card-col",
                  key: col[0].id
                }, [
                  (vue.openBlock(true), vue.createElementBlock(
                    vue.Fragment,
                    null,
                    vue.renderList(col, (item) => {
                      return vue.openBlock(), vue.createBlock(_component_community_card, {
                        key: item.id,
                        item,
                        onClick: ($event) => $options.onCardClick(item),
                        onLike: ($event) => $options.onLike(item)
                      }, null, 8, ["item", "onClick", "onLike"]);
                    }),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ]);
              }),
              128
              /* KEYED_FRAGMENT */
            ))
          ]),
          vue.createElementVNode("view", { class: "list-bottom-space" })
        ])
      ]),
      vue.createVNode(_component_custom_tabbar, {
        current: 4,
        onChange: $options.onTabChange
      }, null, 8, ["onChange"])
    ]);
  }
  const PagesMyMy = /* @__PURE__ */ _export_sfc(_sfc_main$c, [["render", _sfc_render$b], ["__scopeId", "data-v-2f1ef635"], ["__file", "D:/jqm-uni-app/jqm_app/pages/my/my.vue"]]);
  const BASE_URL = "http://localhost:6600";
  function request(options) {
    const userStore = useUserStore();
    return new Promise((resolve, reject) => {
      uni.request({
        url: BASE_URL + options.url,
        method: options.method || "POST",
        header: {
          "Content-Type": "application/json",
          // token 已是完整 "Bearer xxx" 格式，未登录时不携带
          ...userStore.token ? {
            Authorization: userStore.token
          } : {}
        },
        data: options.data || {},
        success: (res) => {
          const body = res.data || {};
          if (res.statusCode === 200 && body.success) {
            resolve(body.data);
          } else {
            uni.showToast({
              title: body.message || "请求失败，请稍后再试",
              icon: "none",
              duration: 1800
            });
            reject(body);
          }
        },
        fail: (err) => {
          uni.showToast({
            title: "网络异常，请稍后再试",
            icon: "none",
            duration: 1800
          });
          reject(err);
        }
      });
    });
  }
  const SVG_CAMERA = "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><circle cx='12' cy='12' r='12' fill='#000000'/><rect x='5' y='8' width='11' height='8' rx='1.8' fill='#ffffff'/><circle cx='10.5' cy='12' r='2.2' fill='none' stroke='#000000' stroke-width='1.4'/><path d='M17.5 10.5l3.5-2v7l-3.5-2z' fill='#ffffff'/></svg>";
  const toSrc$1 = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  const _sfc_main$b = {
    data() {
      return {
        SVG_CAMERA,
        form: {
          nickname: "",
          username: "",
          gender: 0
        }
      };
    },
    computed: {
      userInfo() {
        return useUserStore().userInfo;
      },
      avatar() {
        return this.userInfo && this.userInfo.avatar || "/static/icon/avatar.png";
      },
      genderLabel() {
        return ["未知", "男", "女"][this.form.gender] || "未知";
      }
    },
    onLoad() {
      this.form.nickname = this.userInfo && this.userInfo.nickname || "";
      this.form.username = this.userInfo && this.userInfo.username || "";
      this.form.gender = this.userInfo && this.userInfo.gender != null ? this.userInfo.gender : 0;
      this.loadProfile();
    },
    methods: {
      toSrc: toSrc$1,
      chooseGender() {
        uni.showActionSheet({
          itemList: ["未知", "男", "女"],
          success: (res) => {
            this.form.gender = res.tapIndex;
          }
        });
      },
      // 拉取后端资料回显(失败静默用 Pinia 兜底值)
      async loadProfile() {
        try {
          const res = await request({
            url: "/user/user_profile/mine"
          });
          if (res && res.username)
            this.form.username = res.username;
          if (res && res.gender != null)
            this.form.gender = res.gender;
        } catch (e) {
        }
      },
      onBack() {
        uni.navigateBack();
      },
      onChooseAvatar() {
        uni.chooseImage({
          count: 1,
          sizeType: ["compressed"],
          success: (res) => {
            const path = res.tempFilePaths && res.tempFilePaths[0];
            if (!path)
              return;
            const userStore = useUserStore();
            userStore.setUser(Object.assign({}, this.userInfo || {}, {
              avatar: path
            }));
          }
        });
      },
      async onSave() {
        const nickname = this.form.nickname.trim();
        if (!nickname) {
          uni.showToast({
            title: "请输入昵称",
            icon: "none"
          });
          return;
        }
        const username = this.form.username.trim();
        if (!/^[a-zA-Z0-9_]{4,32}$/.test(username)) {
          uni.showToast({
            title: "ID仅支持4-32位字母、数字或下划线",
            icon: "none"
          });
          return;
        }
        const res = await request({
          url: "/user/user_profile/update",
          data: {
            username,
            gender: this.form.gender
          }
        });
        const userStore = useUserStore();
        userStore.setUser(Object.assign({}, this.userInfo || {}, {
          nickname,
          username: res && res.username || username,
          gender: (res && res.gender) != null ? res.gender : this.form.gender
        }));
        uni.showToast({
          title: "保存成功",
          icon: "success"
        });
        setTimeout(() => uni.navigateBack(), 600);
      }
    }
  };
  function _sfc_render$a(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", { class: "status-bar" }),
      vue.createElementVNode("view", { class: "nav" }, [
        vue.createElementVNode("view", {
          class: "back",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.onBack && $options.onBack(...args))
        }, [
          vue.createElementVNode("text", { class: "back-ico" }, "←")
        ]),
        vue.createElementVNode("text", { class: "nav-title" }, "修改资料"),
        vue.createElementVNode("view", { class: "nav-placeholder" })
      ]),
      vue.createElementVNode("view", {
        class: "avatar-wrap",
        onClick: _cache[1] || (_cache[1] = (...args) => $options.onChooseAvatar && $options.onChooseAvatar(...args))
      }, [
        vue.createElementVNode("image", {
          class: "avatar",
          src: $options.avatar,
          mode: "aspectFill"
        }, null, 8, ["src"]),
        vue.createElementVNode("view", { class: "camera" }, [
          vue.createElementVNode("image", {
            class: "camera-img",
            src: $options.toSrc($data.SVG_CAMERA),
            mode: "aspectFit"
          }, null, 8, ["src"])
        ])
      ]),
      vue.createElementVNode("view", { class: "form" }, [
        vue.createElementVNode("text", { class: "label" }, "昵称"),
        vue.withDirectives(vue.createElementVNode(
          "input",
          {
            class: "ipt",
            "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => $data.form.nickname = $event),
            placeholder: "请输入昵称",
            "placeholder-class": "ph"
          },
          null,
          512
          /* NEED_PATCH */
        ), [
          [vue.vModelText, $data.form.nickname]
        ]),
        vue.createElementVNode("text", { class: "label gap" }, "ID"),
        vue.withDirectives(vue.createElementVNode(
          "input",
          {
            class: "ipt",
            "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => $data.form.username = $event),
            placeholder: "请输入ID",
            "placeholder-class": "ph"
          },
          null,
          512
          /* NEED_PATCH */
        ), [
          [vue.vModelText, $data.form.username]
        ]),
        vue.createElementVNode("text", { class: "label gap" }, "性别"),
        vue.createElementVNode("view", {
          class: "gender-cell",
          "hover-class": "cell-hover",
          onClick: _cache[4] || (_cache[4] = (...args) => $options.chooseGender && $options.chooseGender(...args))
        }, [
          vue.createElementVNode(
            "text",
            { class: "gender-value" },
            vue.toDisplayString($options.genderLabel),
            1
            /* TEXT */
          ),
          vue.createElementVNode("text", { class: "gender-arrow" }, "›")
        ])
      ]),
      vue.createElementVNode("view", { class: "save-wrap" }, [
        vue.createElementVNode("view", {
          class: "save-btn",
          "hover-class": "save-hover",
          onClick: _cache[5] || (_cache[5] = (...args) => $options.onSave && $options.onSave(...args))
        }, [
          vue.createElementVNode("text", { class: "save-txt" }, "保存修改")
        ])
      ])
    ]);
  }
  const PagesMyProfile = /* @__PURE__ */ _export_sfc(_sfc_main$b, [["render", _sfc_render$a], ["__scopeId", "data-v-daa3bc30"], ["__file", "D:/jqm-uni-app/jqm_app/pages/my/profile.vue"]]);
  const _sfc_main$a = {
    methods: {
      onBack() {
        uni.navigateBack();
      },
      onFeedback() {
        uni.showToast({
          title: "意见与反馈",
          icon: "none"
        });
      },
      onAbout() {
        uni.showToast({
          title: "关于RORO",
          icon: "none"
        });
      },
      onAccount() {
        uni.navigateTo({
          url: "/pages/my/account-settings"
        });
      },
      onPrivacy() {
        uni.showToast({
          title: "隐私设置",
          icon: "none"
        });
      },
      onTeenMode() {
        uni.showToast({
          title: "未成年人模式",
          icon: "none"
        });
      },
      onClearCache() {
        uni.showToast({
          title: "缓存已清理",
          icon: "success"
        });
      },
      onLogout() {
        uni.showModal({
          title: "退出登陆",
          content: "确定要退出当前账号吗？",
          success: (res) => {
            if (!res.confirm)
              return;
            const userStore = useUserStore();
            userStore.clearUser();
            uni.reLaunch({
              url: "/pages/login/login"
            });
          }
        });
      }
    }
  };
  function _sfc_render$9(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", { class: "status-bar" }),
      vue.createElementVNode("view", { class: "nav" }, [
        vue.createElementVNode("view", {
          class: "back",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.onBack && $options.onBack(...args))
        }, [
          vue.createElementVNode("text", { class: "back-ico" }, "←")
        ]),
        vue.createElementVNode("text", { class: "nav-title" }, "设置"),
        vue.createElementVNode("view", { class: "nav-placeholder" })
      ]),
      vue.createElementVNode("view", { class: "group" }, [
        vue.createElementVNode("view", {
          class: "cell",
          "hover-class": "cell-hover",
          onClick: _cache[1] || (_cache[1] = (...args) => $options.onFeedback && $options.onFeedback(...args))
        }, [
          vue.createElementVNode("text", { class: "cell-txt" }, "意见与反馈")
        ]),
        vue.createElementVNode("view", {
          class: "cell",
          "hover-class": "cell-hover",
          onClick: _cache[2] || (_cache[2] = (...args) => $options.onAbout && $options.onAbout(...args))
        }, [
          vue.createElementVNode("text", { class: "cell-txt" }, "关于RORO"),
          vue.createElementVNode("text", { class: "cell-arrow" }, "›")
        ])
      ]),
      vue.createElementVNode("view", { class: "group" }, [
        vue.createElementVNode("view", {
          class: "cell",
          "hover-class": "cell-hover",
          onClick: _cache[3] || (_cache[3] = (...args) => $options.onAccount && $options.onAccount(...args))
        }, [
          vue.createElementVNode("text", { class: "cell-txt" }, "账号设置"),
          vue.createElementVNode("text", { class: "cell-arrow" }, "›")
        ]),
        vue.createElementVNode("view", {
          class: "cell",
          "hover-class": "cell-hover",
          onClick: _cache[4] || (_cache[4] = (...args) => $options.onPrivacy && $options.onPrivacy(...args))
        }, [
          vue.createElementVNode("text", { class: "cell-txt" }, "隐私设置"),
          vue.createElementVNode("text", { class: "cell-arrow" }, "›")
        ]),
        vue.createElementVNode("view", {
          class: "cell",
          "hover-class": "cell-hover",
          onClick: _cache[5] || (_cache[5] = (...args) => $options.onTeenMode && $options.onTeenMode(...args))
        }, [
          vue.createElementVNode("text", { class: "cell-txt" }, "未成年人模式"),
          vue.createElementVNode("text", { class: "cell-arrow" }, "›")
        ]),
        vue.createElementVNode("view", {
          class: "cell",
          "hover-class": "cell-hover",
          onClick: _cache[6] || (_cache[6] = (...args) => $options.onClearCache && $options.onClearCache(...args))
        }, [
          vue.createElementVNode("text", { class: "cell-txt" }, "清理缓存"),
          vue.createElementVNode("text", { class: "cell-arrow" }, "›")
        ])
      ]),
      vue.createElementVNode("view", { class: "logout-wrap" }, [
        vue.createElementVNode("view", {
          class: "logout-btn",
          "hover-class": "logout-hover",
          onClick: _cache[7] || (_cache[7] = (...args) => $options.onLogout && $options.onLogout(...args))
        }, [
          vue.createElementVNode("text", { class: "logout-txt" }, "退出登陆")
        ])
      ])
    ]);
  }
  const PagesMySettings = /* @__PURE__ */ _export_sfc(_sfc_main$a, [["render", _sfc_render$9], ["__scopeId", "data-v-870eae83"], ["__file", "D:/jqm-uni-app/jqm_app/pages/my/settings.vue"]]);
  const _sfc_main$9 = {
    computed: {
      userInfo() {
        return useUserStore().userInfo;
      },
      // 手机号脱敏：153******34
      maskedPhone() {
        const phone = this.userInfo && this.userInfo.phoneNumber || "";
        if (!phone || phone.length < 7)
          return "未绑定";
        return phone.slice(0, 3) + "******" + phone.slice(-2);
      },
      douyinName() {
        return this.userInfo && this.userInfo.nickname || "未绑定";
      }
    },
    methods: {
      onBack() {
        uni.navigateBack();
      },
      onPhone() {
        uni.showToast({
          title: "更换手机号",
          icon: "none"
        });
      },
      onDouyin() {
        uni.showToast({
          title: "抖音账号",
          icon: "none"
        });
      },
      onApple() {
        uni.showToast({
          title: "绑定 Apple ID",
          icon: "none"
        });
      },
      onVerify() {
        uni.showToast({
          title: "实名认证",
          icon: "none"
        });
      },
      onCancelAccount() {
        uni.showModal({
          title: "注销账号",
          content: "注销后账号数据将无法恢复，确定要注销吗？",
          success: (res) => {
            if (!res.confirm)
              return;
            uni.showToast({
              title: "注销流程暂未开放",
              icon: "none"
            });
          }
        });
      }
    }
  };
  function _sfc_render$8(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", { class: "status-bar" }),
      vue.createElementVNode("view", { class: "nav" }, [
        vue.createElementVNode("view", {
          class: "back",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.onBack && $options.onBack(...args))
        }, [
          vue.createElementVNode("text", { class: "back-ico" }, "←")
        ]),
        vue.createElementVNode("text", { class: "nav-title" }, "账号设置"),
        vue.createElementVNode("view", { class: "nav-placeholder" })
      ]),
      vue.createElementVNode("view", { class: "group" }, [
        vue.createElementVNode("view", {
          class: "cell",
          "hover-class": "cell-hover",
          onClick: _cache[1] || (_cache[1] = (...args) => $options.onPhone && $options.onPhone(...args))
        }, [
          vue.createElementVNode("text", { class: "cell-txt" }, "手机号"),
          vue.createElementVNode("view", { class: "cell-right" }, [
            vue.createElementVNode(
              "text",
              { class: "cell-value" },
              vue.toDisplayString($options.maskedPhone),
              1
              /* TEXT */
            ),
            vue.createElementVNode("text", { class: "cell-arrow" }, "›")
          ])
        ]),
        vue.createElementVNode("view", {
          class: "cell",
          "hover-class": "cell-hover",
          onClick: _cache[2] || (_cache[2] = (...args) => $options.onDouyin && $options.onDouyin(...args))
        }, [
          vue.createElementVNode("text", { class: "cell-txt" }, "抖音账号"),
          vue.createElementVNode("view", { class: "cell-right" }, [
            vue.createElementVNode(
              "text",
              { class: "cell-value" },
              vue.toDisplayString($options.douyinName),
              1
              /* TEXT */
            ),
            vue.createElementVNode("text", { class: "cell-arrow" }, "›")
          ])
        ]),
        vue.createElementVNode("view", {
          class: "cell",
          "hover-class": "cell-hover",
          onClick: _cache[3] || (_cache[3] = (...args) => $options.onApple && $options.onApple(...args))
        }, [
          vue.createElementVNode("text", { class: "cell-txt" }, "Apple ID"),
          vue.createElementVNode("view", { class: "cell-right" }, [
            vue.createElementVNode("text", { class: "cell-value" }, "未绑定"),
            vue.createElementVNode("text", { class: "cell-arrow" }, "›")
          ])
        ]),
        vue.createElementVNode("view", {
          class: "cell",
          "hover-class": "cell-hover",
          onClick: _cache[4] || (_cache[4] = (...args) => $options.onVerify && $options.onVerify(...args))
        }, [
          vue.createElementVNode("text", { class: "cell-txt" }, "实名认证"),
          vue.createElementVNode("view", { class: "cell-right" }, [
            vue.createElementVNode("text", { class: "cell-value" }, "未认证"),
            vue.createElementVNode("text", { class: "cell-arrow" }, "›")
          ])
        ])
      ]),
      vue.createElementVNode("view", { class: "group" }, [
        vue.createElementVNode("view", {
          class: "cell",
          "hover-class": "cell-hover",
          onClick: _cache[5] || (_cache[5] = (...args) => $options.onCancelAccount && $options.onCancelAccount(...args))
        }, [
          vue.createElementVNode("text", { class: "cell-txt danger" }, "注销账号")
        ])
      ])
    ]);
  }
  const PagesMyAccountSettings = /* @__PURE__ */ _export_sfc(_sfc_main$9, [["render", _sfc_render$8], ["__scopeId", "data-v-695b6a3e"], ["__file", "D:/jqm-uni-app/jqm_app/pages/my/account-settings.vue"]]);
  const _imports_0$2 = "/static/vip/background.png";
  const toSrc = (svg) => "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  const SVG_AGREE = "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><circle cx='12' cy='12' r='10' fill='#f5b940'/><path d='M7.5 12.5l3 3 6-6.5' fill='none' stroke='#fff' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/></svg>";
  const _sfc_main$8 = {
    data() {
      return {
        SVG_AGREE,
        plansOpen: true,
        planIndex: 0,
        // 会员权益图标：/static/vip/v1-6.png，从上到下、从左到右
        benefits: [
          {
            icon: "/static/vip/v1.png",
            text: "专属形象生成"
          },
          {
            icon: "/static/vip/v2.png",
            text: "解锁更多AI角色"
          },
          {
            icon: "/static/vip/v3.png",
            text: "每月获得额外盲盒机会"
          },
          {
            icon: "/static/vip/v4.png",
            text: "解锁会员专属限定表盘"
          },
          {
            icon: "/static/vip/v5.png",
            text: "获得专属会员身份标识"
          },
          {
            icon: "/static/vip/v6.png",
            text: "加快角色成长，获得更好陪伴"
          }
        ],
        plans: [
          {
            tag: "轻松体验",
            days: 7,
            price: 1
          },
          {
            tag: "热门选择",
            days: 30,
            price: 30
          },
          {
            tag: "超值优惠",
            days: 90,
            price: 80
          }
        ],
        // 会员状态(后端 mall/mall_member/vip_status)
        isVip: false,
        vipExpireDate: "",
        // 支付方式弹窗
        payShow: false,
        payClosing: false,
        payChannel: "wechat",
        // 当前设备是否 iOS(非 iOS 不展示 Apple Pay)
        isIos: false,
        payOptions: [
          {
            key: "wechat",
            name: "微信支付",
            icon: "/static/pay/wechat_pay.png"
          },
          {
            key: "alipay",
            name: "支付宝",
            icon: "/static/pay/ali_pay.png"
          },
          {
            key: "apple",
            name: "Apple Pay",
            icon: "/static/pay/apply_pay.png"
          }
        ]
      };
    },
    computed: {
      payAmount() {
        const plan = this.plans[this.planIndex] || {};
        return Number(plan.price || 0).toFixed(2);
      },
      payDays() {
        const plan = this.plans[this.planIndex] || {};
        return plan.days || 0;
      },
      // 展示的支付方式：非 iOS 设备剔除 Apple Pay
      visiblePayOptions() {
        return this.payOptions.filter((p) => p.key !== "apple" || this.isIos);
      }
    },
    onShow() {
      this.isIos = uni.getSystemInfoSync().platform === "ios";
      this.loadPlans();
      this.loadVipStatus();
    },
    methods: {
      toSrc,
      // 会员套餐列表(失败时保留本地兜底数据)
      async loadPlans() {
        try {
          const res = await request({
            url: "/mall/mall_vip_plan/list",
            method: "GET"
          });
          if (Array.isArray(res) && res.length) {
            this.plans = res.map((p) => ({
              id: p.id,
              tag: p.tag || "",
              days: p.days,
              price: p.price
            }));
            this.planIndex = 0;
          }
        } catch (e) {
        }
      },
      // 当前用户会员状态
      async loadVipStatus() {
        try {
          const res = await request({
            url: "/mall/mall_member/vip_status",
            method: "GET"
          });
          this.isVip = !!(res && res.isVip);
          this.vipExpireDate = res && res.expireDate || "";
        } catch (e) {
        }
      },
      onBack() {
        uni.navigateBack();
      },
      onSubscribe() {
        const plan = this.plans[this.planIndex];
        if (this.isVip) {
          uni.showToast({
            title: `当前已是会员，${this.vipExpireDate} 到期`,
            icon: "none"
          });
          return;
        }
        if (!useUserStore().isLogin) {
          uni.navigateTo({
            url: "/pages/login/login"
          });
          return;
        }
        if (!plan.id) {
          uni.showToast({
            title: "套餐未加载，请稍后再试",
            icon: "none"
          });
          return;
        }
        this.payShow = true;
      },
      // 关闭弹窗：播放滑出动画后再隐藏
      closePay() {
        if (this.payClosing)
          return;
        this.payClosing = true;
        setTimeout(() => {
          this.payShow = false;
          this.payClosing = false;
        }, 250);
      },
      async confirmPay() {
        if (this.payChannel !== "alipay") {
          uni.showToast({
            title: "该支付方式暂未开放",
            icon: "none"
          });
          return;
        }
        this.closePay();
        const plan = this.plans[this.planIndex];
        uni.showLoading({
          title: "正在唤起支付"
        });
        try {
          const res = await request({
            url: "/mall/mall_vip_plan/subscribe",
            data: {
              planId: plan.id
            }
          });
          this.launchAlipay(res && res.payBody);
        } catch (e) {
        }
        uni.hideLoading();
      },
      /**
       * H5 拉起支付宝：注入后端返回的收银台表单 HTML，自动提交跳转支付宝
       */
      launchAlipay(payBody) {
        uni.showToast({
          title: "App端支付暂未开放",
          icon: "none"
        });
      },
      onAgreement(name2) {
        uni.showToast({
          title: name2 + "（暂未开放）",
          icon: "none"
        });
      }
    }
  };
  function _sfc_render$7(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock(
      vue.Fragment,
      null,
      [
        vue.createElementVNode("view", { class: "page" }, [
          vue.createElementVNode("view", { class: "status-bar" }),
          vue.createElementVNode("view", { class: "nav" }, [
            vue.createElementVNode("view", {
              class: "back",
              onClick: _cache[0] || (_cache[0] = (...args) => $options.onBack && $options.onBack(...args))
            }, [
              vue.createElementVNode("text", { class: "back-ico" }, "←")
            ]),
            vue.createElementVNode("text", { class: "nav-title" }, "会员"),
            vue.createElementVNode("view", { class: "nav-placeholder" })
          ]),
          vue.createElementVNode("view", { class: "content" }, [
            vue.createElementVNode("view", { class: "vip-banner" }, [
              vue.createElementVNode("image", {
                class: "vip-bg",
                src: _imports_0$2,
                mode: "aspectFill"
              }),
              vue.createElementVNode("view", { class: "vip-banner-inner" }, [
                vue.createElementVNode("text", { class: "vip-txt" }, "VIP"),
                vue.createElementVNode(
                  "text",
                  { class: "vip-desc" },
                  vue.toDisplayString($data.isVip ? "会员已开通，" + $data.vipExpireDate + " 到期" : "解锁专属，让每一次陪伴都更加精彩"),
                  1
                  /* TEXT */
                )
              ])
            ]),
            vue.createElementVNode("view", { class: "section-title" }, [
              vue.createElementVNode("view", { class: "line" }),
              vue.createElementVNode("text", { class: "section-txt" }, "会员尊享权益"),
              vue.createElementVNode("view", { class: "line" })
            ]),
            vue.createElementVNode("view", { class: "benefit-grid" }, [
              (vue.openBlock(true), vue.createElementBlock(
                vue.Fragment,
                null,
                vue.renderList($data.benefits, (b, i) => {
                  return vue.openBlock(), vue.createElementBlock("view", {
                    class: "benefit",
                    key: i
                  }, [
                    vue.createElementVNode("view", { class: "benefit-ico" }, [
                      vue.createElementVNode("image", {
                        class: "benefit-ico-img",
                        src: b.icon,
                        mode: "aspectFit"
                      }, null, 8, ["src"])
                    ]),
                    vue.createElementVNode(
                      "text",
                      { class: "benefit-txt" },
                      vue.toDisplayString(b.text),
                      1
                      /* TEXT */
                    )
                  ]);
                }),
                128
                /* KEYED_FRAGMENT */
              ))
            ]),
            vue.createElementVNode("view", {
              class: "renew-toggle",
              onClick: _cache[1] || (_cache[1] = ($event) => $data.plansOpen = !$data.plansOpen)
            }, [
              vue.createElementVNode("text", { class: "renew-txt" }, "续费会员"),
              vue.createElementVNode(
                "text",
                {
                  class: vue.normalizeClass(["renew-arrow", { open: $data.plansOpen }])
                },
                "⌄",
                2
                /* CLASS */
              )
            ]),
            vue.withDirectives(vue.createElementVNode(
              "scroll-view",
              {
                class: "plans-scroll",
                "scroll-x": "",
                "show-scrollbar": false
              },
              [
                vue.createElementVNode("view", { class: "plans-row" }, [
                  (vue.openBlock(true), vue.createElementBlock(
                    vue.Fragment,
                    null,
                    vue.renderList($data.plans, (p, i) => {
                      return vue.openBlock(), vue.createElementBlock("view", {
                        class: vue.normalizeClass(["plan", { active: $data.planIndex === i }]),
                        key: i,
                        onClick: ($event) => $data.planIndex = i
                      }, [
                        vue.createElementVNode(
                          "view",
                          {
                            class: vue.normalizeClass(["plan-tag", "tag-" + i])
                          },
                          vue.toDisplayString(p.tag),
                          3
                          /* TEXT, CLASS */
                        ),
                        vue.createElementVNode(
                          "text",
                          { class: "plan-days" },
                          vue.toDisplayString(p.days) + "天",
                          1
                          /* TEXT */
                        ),
                        vue.createElementVNode("view", { class: "plan-price" }, [
                          vue.createElementVNode("text", { class: "yen" }, "¥"),
                          vue.createElementVNode(
                            "text",
                            { class: "num" },
                            vue.toDisplayString(p.price),
                            1
                            /* TEXT */
                          )
                        ])
                      ], 10, ["onClick"]);
                    }),
                    128
                    /* KEYED_FRAGMENT */
                  ))
                ])
              ],
              512
              /* NEED_PATCH */
            ), [
              [vue.vShow, $data.plansOpen]
            ]),
            vue.createElementVNode("view", {
              class: "subscribe-btn",
              "hover-class": "subscribe-hover",
              onClick: _cache[2] || (_cache[2] = (...args) => $options.onSubscribe && $options.onSubscribe(...args))
            }, [
              vue.createElementVNode("text", { class: "subscribe-txt" }, "立即订阅")
            ]),
            vue.createElementVNode("view", { class: "agreement" }, [
              vue.createElementVNode("view", { class: "agree-check" }, [
                vue.createElementVNode("image", {
                  class: "agree-check-img",
                  src: $options.toSrc($data.SVG_AGREE),
                  mode: "aspectFit"
                }, null, 8, ["src"])
              ]),
              vue.createElementVNode("text", { class: "agree-txt" }, "开通会员代表接受"),
              vue.createElementVNode("text", {
                class: "agree-link",
                onClick: _cache[3] || (_cache[3] = ($event) => $options.onAgreement("会员服务协议"))
              }, "《会员服务协议》"),
              vue.createElementVNode("text", { class: "agree-txt" }, "与"),
              vue.createElementVNode("text", {
                class: "agree-link",
                onClick: _cache[4] || (_cache[4] = ($event) => $options.onAgreement("自动续费协议"))
              }, "《自动续费协议》")
            ])
          ])
        ]),
        $data.payShow ? (vue.openBlock(), vue.createElementBlock(
          "view",
          {
            key: 0,
            class: vue.normalizeClass(["pay-mask", { closing: $data.payClosing }]),
            onClick: _cache[5] || (_cache[5] = (...args) => $options.closePay && $options.closePay(...args))
          },
          null,
          2
          /* CLASS */
        )) : vue.createCommentVNode("v-if", true),
        $data.payShow ? (vue.openBlock(), vue.createElementBlock(
          "view",
          {
            key: 1,
            class: vue.normalizeClass(["pay-popup", { closing: $data.payClosing }])
          },
          [
            vue.createElementVNode("view", {
              class: "pay-close",
              onClick: _cache[6] || (_cache[6] = (...args) => $options.closePay && $options.closePay(...args))
            }, [
              vue.createElementVNode("text", { class: "pay-close-ico" }, "✕")
            ]),
            vue.createElementVNode("view", { class: "pay-amount-wrap" }, [
              vue.createElementVNode(
                "text",
                { class: "pay-amount" },
                "¥" + vue.toDisplayString($options.payAmount),
                1
                /* TEXT */
              ),
              vue.createElementVNode(
                "text",
                { class: "pay-days" },
                vue.toDisplayString($options.payDays) + "天卡",
                1
                /* TEXT */
              )
            ]),
            vue.createElementVNode("view", { class: "pay-list" }, [
              (vue.openBlock(true), vue.createElementBlock(
                vue.Fragment,
                null,
                vue.renderList($options.visiblePayOptions, (p) => {
                  return vue.openBlock(), vue.createElementBlock("view", {
                    class: "pay-item",
                    key: p.key,
                    onClick: ($event) => $data.payChannel = p.key
                  }, [
                    vue.createElementVNode("view", { class: "pay-item-left" }, [
                      vue.createElementVNode("image", {
                        class: "pay-icon",
                        src: p.icon,
                        mode: "aspectFit"
                      }, null, 8, ["src"]),
                      vue.createElementVNode(
                        "text",
                        { class: "pay-name" },
                        vue.toDisplayString(p.name),
                        1
                        /* TEXT */
                      )
                    ]),
                    vue.createElementVNode(
                      "view",
                      {
                        class: vue.normalizeClass(["pay-check", { checked: $data.payChannel === p.key }])
                      },
                      [
                        $data.payChannel === p.key ? (vue.openBlock(), vue.createElementBlock("text", {
                          key: 0,
                          class: "pay-check-ico"
                        }, "✓")) : vue.createCommentVNode("v-if", true)
                      ],
                      2
                      /* CLASS */
                    )
                  ], 8, ["onClick"]);
                }),
                128
                /* KEYED_FRAGMENT */
              ))
            ]),
            vue.createElementVNode("view", {
              class: "pay-confirm",
              "hover-class": "pay-confirm-hover",
              onClick: _cache[7] || (_cache[7] = (...args) => $options.confirmPay && $options.confirmPay(...args))
            }, [
              vue.createElementVNode("text", { class: "pay-confirm-txt" }, "确认支付")
            ])
          ],
          2
          /* CLASS */
        )) : vue.createCommentVNode("v-if", true)
      ],
      64
      /* STABLE_FRAGMENT */
    );
  }
  const PagesMyVip = /* @__PURE__ */ _export_sfc(_sfc_main$8, [["render", _sfc_render$7], ["__scopeId", "data-v-df50f03b"], ["__file", "D:/jqm-uni-app/jqm_app/pages/my/vip.vue"]]);
  const _sfc_main$7 = {
    components: {
      cardSwiper: PagesComponentCardSwiperNew,
      cardSwiperNew: PagesComponentCardSwiper,
      customTabbar: PagesComponentBelowMenu
    },
    data() {
      return {
        tabIndex: 0,
        cardImgArr: [],
        // ԭʼ����Դ����������Ըĳɽӿ�����ֵ
        originCardList: []
      };
    },
    computed: {
      // �����Ƿ��������һ���ѽ��� owned:true
      hasUnLockCard() {
        return this.cardImgArr.some((item) => item.owned === true);
      }
    },
    onLoad() {
      this.initCards();
    },
    methods: {
      initCards() {
        if (this.originCardList.length === 0) {
          this.cardImgArr = [
            {
              id: 1,
              src: "/static/card/card1.png",
              owned: true,
              starCount: 5
            },
            {
              id: 2,
              src: "/static/card/card2.png",
              owned: false,
              starCount: 0
            },
            {
              id: 3,
              src: "/static/card/card3.png",
              owned: false,
              starCount: 0
            }
          ];
        } else {
          this.cardImgArr = JSON.parse(JSON.stringify(this.originCardList));
        }
      },
      onTabChange(index) {
        this.tabIndex = index;
      },
      onWatchClick() {
      }
    }
  };
  function _sfc_render$6(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "page-wrap" }, [
      vue.createElementVNode("view", { class: "page-header" }, [
        vue.createElementVNode("view", { class: "header-left" }, [
          vue.createElementVNode("image", {
            class: "menu-img",
            src: _imports_0$7,
            mode: "aspectFit"
          }),
          vue.createElementVNode("image", {
            class: "logo-img",
            src: _imports_1$5,
            mode: "aspectFit"
          })
        ]),
        vue.createElementVNode("view", { class: "header-right" }, [
          vue.createElementVNode("view", { class: "bell-wrap" }, [
            vue.createElementVNode("image", {
              class: "bell-img",
              src: _imports_2$1,
              mode: "aspectFit"
            }),
            vue.createElementVNode("view", { class: "red-dot" })
          ]),
          vue.createElementVNode("image", {
            class: "mail-img",
            src: _imports_3$1,
            mode: "aspectFit"
          }),
          vue.createElementVNode("image", {
            class: "avatar-img",
            src: _imports_4$1,
            mode: "aspectFill"
          })
        ])
      ]),
      vue.createElementVNode("view", {
        class: "watch-status",
        onClick: _cache[0] || (_cache[0] = (...args) => $options.onWatchClick && $options.onWatchClick(...args))
      }, [
        vue.createElementVNode("image", {
          class: "watch-icon",
          src: _imports_5$1,
          mode: "aspectFit"
        }),
        vue.createElementVNode("text", { class: "watch-text" }, "��������� | 90%"),
        vue.createElementVNode("image", {
          class: "arrow-right",
          src: _imports_6,
          mode: "aspectFit"
        })
      ])
    ]);
  }
  const PagesComponentTopNav = /* @__PURE__ */ _export_sfc(_sfc_main$7, [["render", _sfc_render$6], ["__scopeId", "data-v-837160e7"], ["__file", "D:/jqm-uni-app/jqm_app/pages/component/top-nav.vue"]]);
  const handlers = /* @__PURE__ */ new Set();
  function onSubtitle(fn) {
    handlers.add(fn);
    return () => handlers.delete(fn);
  }
  function pushSubtitle(payload) {
    if (!payload)
      return;
    const data = typeof payload === "string" ? { text: payload } : payload;
    if (!data.text)
      return;
    handlers.forEach((fn) => {
      try {
        fn(data);
      } catch (e) {
      }
    });
  }
  const _sfc_main$6 = {
    data() {
      return {
        engine: null,
        zg: null,
        // 真正的 SDK 实例 = engine.zegoWebRTC
        userId: "user_h5_001",
        roomId: "room_h5_001",
        userStreamId: "stream_user_h5_001",
        token: "",
        agentInstanceId: "",
        agentStreamId: "",
        appID: 1858989743,
        digital_human_id: "63c3aa64-1d80-4b04-a0be-1c65614eb7eb",
        config_id: "web",
        isRoomConnected: false,
        playStream: null,
        videoDom: null,
        audioCtx: null,
        localStream: null,
        isPublishing: false,
        hasPublished: false,
        pubStateRaw: null,
        soundLevelOn: false,
        micGranted: false,
        // 推流质量
        lastQualityLog: 0,
        lastQualityStats: null,
        lastAudioBitrate: null,
        retryCount: 0,
        needClickPlay: false,
        showUnmuteBtn: false,
        delayTimer: null,
        inputText: "",
        debugLog: [],
        subtitle: {
          visible: false,
          role: "agent",
          text: "",
          streaming: false,
          messageId: ""
        },
        subtitleBound: false,
        subtitleHideTimer: null,
        subtitleUnsub: null,
        zimSubtitleBound: false,
        zimConnected: false,
        zimRoomJoined: false,
        zimOffMessage: null
      };
    },
    onLoad() {
      this.subtitleUnsub = onSubtitle((payload) => {
        if (!payload || !payload.text)
          return;
        this.applySubtitle(
          payload.role || "agent",
          payload.text,
          payload.end !== false,
          true,
          payload.id || "",
          true
        );
      });
    },
    onUnload() {
      if (this.subtitleUnsub)
        this.subtitleUnsub();
      if (this.subtitleHideTimer)
        clearTimeout(this.subtitleHideTimer);
      this.stopCall();
    },
    methods: {
      // ================= 日志 =================
      log(...args) {
        formatAppLog("log", "at pages/web-human/web-human.vue:136", ...args);
        const line = args.map((a) => typeof a === "object" ? JSON.stringify(a) : a).join(" ");
        this.debugLog.push(line);
        if (this.debugLog.length > 24)
          this.debugLog.shift();
      },
      toast(title, duration = 2500) {
        uni.showToast({
          title,
          icon: "none",
          duration
        });
      },
      normalizeCb(a, b, c, d) {
        if (a !== null && typeof a === "object" && !Array.isArray(a)) {
          return {
            id: a.streamID || a.roomID || "",
            state: a.state,
            errorCode: a.errorCode,
            extendedData: a.extendedData
          };
        }
        return {
          id: a,
          state: b,
          errorCode: c,
          extendedData: d
        };
      },
      unwrapMediaStream(s) {
        if (!s)
          return null;
        try {
          if (typeof s.getMediaStream === "function")
            return s.getMediaStream();
        } catch (e) {
        }
        return s;
      },
      audioTracksOf(s) {
        const ms = this.unwrapMediaStream(s);
        if (ms && typeof ms.getAudioTracks === "function")
          return ms.getAudioTracks();
        return [];
      },
      videoTracksOf(s) {
        const ms = this.unwrapMediaStream(s);
        if (ms && typeof ms.getVideoTracks === "function")
          return ms.getVideoTracks();
        return [];
      },
      // ★ 兼容嵌套结构：你这个 SDK 是 stats.audio.audioBitrate
      pickAudioBitrate(stats) {
        if (!stats)
          return null;
        if (stats.audio && typeof stats.audio === "object") {
          for (const k of ["audioBitrate", "audioSendBitrate", "bitrate"]) {
            if (stats.audio[k] !== void 0 && stats.audio[k] !== null)
              return stats.audio[k];
          }
        }
        const flat = [
          "audioSendBitrate",
          "audioBitrate",
          "audioSendBitrateBps",
          "audioSentBitrate",
          "sendAudioBitrate",
          "audioKbps"
        ];
        for (const k of flat) {
          if (stats[k] !== void 0 && stats[k] !== null)
            return stats[k];
        }
        for (const k in stats) {
          if (/audio/i.test(k) && /bitrate/i.test(k))
            return stats[k];
        }
        return null;
      },
      pickAudioMuteState(stats) {
        if (!stats)
          return null;
        if (stats.audio && stats.audio.muteState !== void 0)
          return stats.audio.muteState;
        if (stats.muteState !== void 0)
          return stats.muteState;
        return null;
      },
      // ================= AudioContext =================
      async resumeAudioContext() {
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC)
            return;
          if (!this.audioCtx)
            this.audioCtx = new AC();
          if (this.audioCtx.state === "suspended") {
            await this.audioCtx.resume();
            this.log("🔈 AudioContext resumed:", this.audioCtx.state);
          }
        } catch (e) {
          this.log("⚠️ AudioContext 异常:", e.message);
        }
      },
      // ================= 麦克风权限 =================
      async requestMicPermission() {
        try {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            const secure = typeof window !== "undefined" && window.isSecureContext;
            this.log(
              "❌ getUserMedia 不可用 | isSecureContext:",
              secure,
              "| origin:",
              typeof location !== "undefined" ? location.origin : "N/A"
            );
            this.toast(secure ? "当前环境不支持麦克风" : "必须 HTTPS 访问才能用麦克风", 4e3);
            return false;
          }
          let state = "prompt";
          try {
            if (navigator.permissions && navigator.permissions.query) {
              const p = await navigator.permissions.query({
                name: "microphone"
              });
              state = p.state;
            }
          } catch (e) {
          }
          if (state === "denied") {
            this.log("❌ 麦克风权限已被拒绝");
            this.toast("麦克风被禁用，请点地址栏 🔒 允许", 4e3);
            return false;
          }
          const probe = await navigator.mediaDevices.getUserMedia({
            audio: true,
            video: false
          });
          const tracks = probe.getAudioTracks();
          this.log(
            "🎤 麦克风授权成功 | 轨道数:",
            tracks.length,
            "| 设备:",
            tracks.map((t) => t.label || "(无label)").join(",")
          );
          await this.runMicLevelProbe(probe);
          tracks.forEach((t) => t.stop());
          this.micGranted = true;
          return true;
        } catch (e) {
          this.log("❌ 麦克风授权失败:", e.name, e.message);
          const map = {
            NotAllowedError: "麦克风权限被拒绝，请点地址栏 🔒 允许",
            PermissionDeniedError: "麦克风权限被拒绝",
            NotFoundError: "没有检测到麦克风设备",
            DevicesNotFoundError: "没有检测到麦克风设备",
            NotReadableError: "麦克风被其他程序占用",
            TrackStartError: "麦克风被其他程序占用",
            SecurityError: "必须 HTTPS 访问才能用麦克风"
          };
          this.toast(map[e.name] || "麦克风异常: " + e.name, 4e3);
          return false;
        }
      },
      runMicLevelProbe(stream) {
        return new Promise((resolve) => {
          try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC)
              return resolve();
            const ctx = new AC();
            const src = ctx.createMediaStreamSource(stream);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 512;
            src.connect(analyser);
            const buf = new Uint8Array(analyser.fftSize);
            let peak = 0;
            let ticks = 0;
            const timer = setInterval(() => {
              analyser.getByteTimeDomainData(buf);
              for (let i = 0; i < buf.length; i++) {
                const v = Math.abs(buf[i] - 128);
                if (v > peak)
                  peak = v;
              }
              ticks++;
              if (ticks >= 20) {
                clearInterval(timer);
                try {
                  src.disconnect();
                } catch (e) {
                }
                try {
                  ctx.close();
                } catch (e) {
                }
                this.log("🎚 麦克风 2s 峰值:", peak, peak < 3 ? "（几乎无声）" : "（拾音正常）");
                if (peak < 3)
                  this.toast("麦克风拾音几乎为 0，请检查设备", 4e3);
                resolve();
              }
            }, 100);
          } catch (e) {
            this.log("⚠️ 电平检测异常:", e.message);
            resolve();
          }
        });
      },
      // ================= 创建本地纯音频流 =================
      async createLocalStreamSafe() {
        if (this.localStream)
          return this.localStream;
        const zg = this.zg;
        if (!zg) {
          this.log("❌ zg（zegoWebRTC）不存在");
          return null;
        }
        const paramSets = [
          {
            camera: {
              video: false,
              audio: true
            }
          },
          {
            camera: {
              video: true,
              audio: true
            }
          },
          {}
        ];
        for (const p of paramSets) {
          try {
            this.log("🎬 createZegoStream 尝试参数:", JSON.stringify(p));
            const s = await zg.createZegoStream(p);
            if (!s) {
              this.log("⚠️ createZegoStream 返回空");
              continue;
            }
            const a = this.audioTracksOf(s);
            const v = this.videoTracksOf(s);
            this.log(`✅ createZegoStream 成功 | 音频:${a.length} 视频:${v.length}`);
            a.forEach((t, i) => this.log(
              `  音频[${i}] label:${t.label || "-"} enabled:${t.enabled} muted:${t.muted} state:${t.readyState}`
            ));
            if (a.length === 0) {
              this.log("⚠️ 无音频轨，继续尝试下一组参数");
              continue;
            }
            this.localStream = s;
            return s;
          } catch (e) {
            this.log(`⚠️ createZegoStream 失败 | ${e.name}: ${e.message}`);
          }
        }
        this.log("❌ createZegoStream 全部失败");
        return null;
      },
      // ================= 引擎初始化 =================
      async initEngine() {
        this.log("【1】初始化引擎 | scenario: 7（AI Agent 推荐语聊房场景）");
        this.engine = await ZegoExpressEngine$1.createEngineWithProfile({
          appID: this.appID,
          scenario: 7
        });
        this.zg = this.engine.zegoWebRTC || null;
        this.log("【2】引擎创建成功 | zegoWebRTC:", !!this.zg);
        this.bindSubtitleEvents();
        const zg = this.zg || this.engine;
        zg.on("roomStateUpdate", (roomID, state, errorCode, extendedData) => {
          this.log("🎯 roomStateUpdate:", roomID, "| state:", state, "| err:", errorCode);
          if (state === 2 || state === "CONNECTED" || state === "LOGINED") {
            this.isRoomConnected = true;
            this.log("✅ 房间 CONNECTED");
          } else if (state === 0 || state === "DISCONNECTED") {
            this.isRoomConnected = false;
          }
        });
        zg.on("playerStateUpdate", (...args) => {
          const r = this.normalizeCb(...args);
          this.log("🎬 playerStateUpdate | id:", r.id, "| state:", r.state, "| err:", r.errorCode);
          if (r.id && this.agentStreamId && r.id !== this.agentStreamId)
            return;
          if (r.state === 2 || r.state === "PLAYING")
            this.log("✅ 拉流 PLAYING");
          else if (r.errorCode)
            this.toast(`拉流异常，错误码${r.errorCode}`);
        });
        zg.on("publisherStateUpdate", (...args) => {
          const r = this.normalizeCb(...args);
          this.pubStateRaw = r;
          this.log("📤 publisherStateUpdate | id:", r.id, "| state:", r.state, "| err:", r.errorCode);
          if (r.state === 2 || r.state === "PUBLISHING") {
            this.isPublishing = true;
            this.hasPublished = true;
            this.log("✅ 推流已建立 PUBLISHING");
          } else if (r.state === 1 || r.state === "PUBLISH_REQUESTING") {
            this.log("⏳ 推流请求中");
          } else if (r.state === 0 || r.state === "NO_PUBLISH") {
            this.isPublishing = false;
          }
          if (r.errorCode)
            this.log("❌ 推流错误码:", r.errorCode);
        });
        zg.on("publishQualityUpdate", (streamID, stats) => {
          this.lastQualityStats = stats;
          const abr = this.pickAudioBitrate(stats);
          const mute = this.pickAudioMuteState(stats);
          this.lastAudioBitrate = abr;
          const now2 = Date.now();
          if (now2 - this.lastQualityLog < 3e3)
            return;
          this.lastQualityLog = now2;
          this.log(
            `📊 推流质量 | 音频码率:${abr} kbps | 音频静音:${mute} | 视频静音:${stats && stats.video ? stats.video.muteState : "-"}`
          );
          if (abr === 0 || abr === null) {
            this.log("📊 完整 stats:", JSON.stringify(stats));
          }
        });
        zg.on("soundLevelUpdate", (levels) => {
          this.log("🎙 soundLevelUpdate:", JSON.stringify(levels));
        });
        this.log("【3】监听注册完毕");
      },
      // ================= 推流 =================
      async startPublishAudio() {
        if (this.hasPublished)
          return this.log("ℹ️ 已推流，跳过");
        const zg = this.zg;
        if (!zg)
          return this.log("❌ zg 不存在，无法推流");
        if (!this.localStream) {
          this.log("❌ localStream 为空，拒绝推流");
          this.toast("本地流创建失败，无法通话", 4e3);
          return;
        }
        try {
          this.log("【4】开始推流 | streamID:", this.userStreamId);
          await zg.startPublishingStream(this.userStreamId, this.localStream);
          this.log("✅ startPublishingStream 调用成功");
          this.hasPublished = true;
          try {
            if (typeof zg.mutePublishStreamAudio === "function") {
              await zg.mutePublishStreamAudio(false);
              this.log("🔊 mutePublishStreamAudio(false) 已确认");
            }
          } catch (e) {
            this.log("⚠️ mutePublishStreamAudio 异常:", e.message);
          }
          this.startSoundLevelMonitor();
          setTimeout(() => {
            this.log(
              "🔎 推流回查 isPublishing:",
              this.isPublishing,
              "| 音频码率:",
              this.lastAudioBitrate,
              "|",
              JSON.stringify(this.pubStateRaw)
            );
          }, 6e3);
          uni.showToast({
            title: "推流已发起",
            icon: "success"
          });
        } catch (err) {
          this.hasPublished = false;
          this.log("❌ 推流异常:", err.name, err.message, "code:", err.code);
          this.toast(`推流失败 ${err.name || ""} ${err.message || ""}`, 4e3);
        }
      },
      async startSoundLevelMonitor() {
        if (this.soundLevelOn)
          return;
        const zg = this.zg;
        try {
          if (zg && typeof zg.startSoundLevelMonitor === "function") {
            try {
              await zg.startSoundLevelMonitor(100);
            } catch (e1) {
              await zg.startSoundLevelMonitor();
            }
            this.soundLevelOn = true;
            this.log("🎙 采集电平监测已启动");
          }
        } catch (e) {
          this.log("⚠️ startSoundLevelMonitor 失败:", e.message);
        }
      },
      // ================= 拉流播放 =================
      async handleClickPlay() {
        this.log("👉 点击画面 needClickPlay:", this.needClickPlay, "streamId:", this.agentStreamId);
        if (!this.needClickPlay || !this.agentStreamId || !this.engine) {
          this.log("❌ 不满足拉流条件");
          return;
        }
        await this.resumeAudioContext();
        let playTimeout = setTimeout(() => {
          this.log("❌ 拉流超时 4s");
          this.toast("拉流超时，请稍后再点");
        }, 4e3);
        try {
          const zg = this.zg;
          const stream = await zg.startPlayingStream(this.agentStreamId, {
            jitterBufferTarget: 500
          });
          clearTimeout(playTimeout);
          this.log("✅ startPlayingStream 返回:", !!stream);
          if (!stream)
            throw new Error("startPlayingStream 返回空");
          this.playStream = stream;
          this.needClickPlay = false;
          const container = document.getElementById("video-container");
          if (!container)
            throw new Error("找不到 video-container 容器");
          container.innerHTML = "";
          const videoDom = document.createElement("video");
          videoDom.id = "rawVideo";
          videoDom.autoplay = true;
          videoDom.playsInline = true;
          videoDom.setAttribute("webkit-playsinline", "true");
          videoDom.setAttribute("x5-playsinline", "true");
          videoDom.style.width = "100%";
          videoDom.style.height = "100%";
          videoDom.style.objectFit = "cover";
          container.appendChild(videoDom);
          videoDom.muted = true;
          videoDom.volume = 1;
          const ms = this.unwrapMediaStream(stream);
          videoDom.srcObject = ms || stream;
          this.videoDom = videoDom;
          try {
            await videoDom.play();
            videoDom.muted = false;
            videoDom.volume = 1;
            this.showUnmuteBtn = false;
            this.log("✅ play 成功，已解除静音 muted:", videoDom.muted);
          } catch (e) {
            this.log("❌ play() 被拦截:", e.message || e);
            this.showUnmuteBtn = true;
            this.toast("视频被拦截，请点右下角开启声音", 3e3);
          }
          try {
            if (typeof zg.muteSpeaker === "function") {
              zg.muteSpeaker(false);
              this.log("🔊 muteSpeaker(false) 已执行");
            }
          } catch (e) {
          }
          try {
            if (typeof zg.setAudioRouteToSpeaker === "function") {
              zg.setAudioRouteToSpeaker();
              this.log("🔊 setAudioRouteToSpeaker 已执行");
            }
          } catch (e) {
          }
          const vTracks = ms && ms.getVideoTracks ? ms.getVideoTracks() : [];
          const aTracks = ms && ms.getAudioTracks ? ms.getAudioTracks() : [];
          this.log("🎞 视频轨:", vTracks.length, "音频轨:", aTracks.length);
          aTracks.forEach((t, i) => {
            if (!t.enabled)
              t.enabled = true;
            this.log(`🎵 音频轨[${i}] enabled:`, t.enabled, "muted:", t.muted, "state:", t.readyState);
          });
        } catch (e) {
          clearTimeout(playTimeout);
          this.log("❌ startPlayingStream 异常:", e.message || e);
          this.toast("拉流异常:" + (e.message || e));
        }
      },
      async forceUnmute() {
        await this.resumeAudioContext();
        if (!this.videoDom)
          return;
        this.videoDom.muted = false;
        this.videoDom.volume = 1;
        try {
          await this.videoDom.play();
        } catch (e) {
        }
        try {
          const zg = this.zg;
          if (zg && typeof zg.muteSpeaker === "function")
            zg.muteSpeaker(false);
        } catch (e) {
        }
        this.showUnmuteBtn = false;
        this.toast("已开启声音");
      },
      // ================= ZIM 字幕通道 =================
      async initZimSubtitle() {
        if (this.zimSubtitleBound)
          return;
        this.zimSubtitleBound = true;
        try {
          this.zimOffMessage = onZimMessage((msg) => {
            if (msg.direction === 1)
              return;
            this.handleSubtitlePayload(msg.message);
            if (msg.extendedData)
              this.handleSubtitlePayload(msg.extendedData);
          });
          await ensureZimLogin();
          this.zimConnected = true;
          if (this.roomId) {
            await enterZimRoom(this.roomId);
            this.zimRoomJoined = true;
          }
          this.log("🎬 ZIM 字幕通道已连接 | room:", this.roomId);
        } catch (e) {
          this.zimConnected = false;
          this.log("⚠️ ZIM 字幕通道未连接:", e && e.message);
        }
      },
      closeZimSubtitle() {
        if (this.zimOffMessage) {
          this.zimOffMessage();
          this.zimOffMessage = null;
        }
        if (this.zimRoomJoined) {
          leaveZimRoom(this.roomId);
          this.zimRoomJoined = false;
        }
        this.zimSubtitleBound = false;
        this.zimConnected = false;
      },
      // ================= 字幕 =================
      bindSubtitleEvents() {
        const zg = this.zg || this.engine && this.engine.zegoWebRTC;
        if (!zg || typeof zg.on !== "function" || this.subtitleBound)
          return;
        this.subtitleBound = true;
        const sub = (name2, fn) => {
          try {
            zg.on(name2, fn);
            this.log("🎬 已订阅字幕事件:", name2);
          } catch (e) {
            this.log("⚠️ 字幕事件订阅失败:", name2, e && e.message);
          }
        };
        sub("recvExperimentalAPI", (result) => {
          this.log("🎬 recvExperimentalAPI:", JSON.stringify(result).slice(0, 240));
          this.handleSubtitlePayload(result);
        });
        sub("IMRecvBroadcastMessage", (roomID, list) => this.handleSubtitlePayload(list));
        sub("IMRecvBarrageMessage", (roomID, list) => this.handleSubtitlePayload(list));
        sub("IMRecvCustomCommand", (roomID, fromUser, command) => this.handleSubtitlePayload(command));
      },
      handleSubtitlePayload(raw, depth = 0) {
        if (raw === null || raw === void 0 || depth > 5)
          return;
        if (typeof raw === "string") {
          const str = raw.trim();
          if (!str)
            return;
          if (str[0] === "{" || str[0] === "[") {
            try {
              this.handleSubtitlePayload(JSON.parse(str), depth + 1);
            } catch (e) {
            }
          }
          return;
        }
        if (Array.isArray(raw)) {
          raw.forEach((item) => this.handleSubtitlePayload(item, depth + 1));
          return;
        }
        if (typeof raw !== "object")
          return;
        const cmd = raw.Cmd !== void 0 ? raw.Cmd : raw.cmd;
        const data = raw.Data !== void 0 ? raw.Data : raw.data;
        if ((cmd === 3 || cmd === 4) && data && typeof data === "object") {
          const text = data.Text !== void 0 ? data.Text : data.text;
          const end = !!(data.EndFlag !== void 0 ? data.EndFlag : data.endFlag);
          const start = !!(data.StartFlag !== void 0 ? data.StartFlag : data.startFlag);
          const mid = data.MessageId !== void 0 ? data.MessageId : data.messageId;
          this.applySubtitle(cmd === 3 ? "user" : "agent", text, end, start, mid);
          return;
        }
        if (typeof raw.text === "string" && (raw.role || raw.type === "subtitle")) {
          const role = raw.role === "user" ? "user" : "agent";
          this.applySubtitle(role, raw.text, raw.end !== false, !!raw.start, raw.id);
          return;
        }
        const keys = [
          "msgContent",
          "msg_content",
          "content",
          "message",
          "params",
          "payload",
          "Data",
          "data"
        ];
        for (let i = 0; i < keys.length; i++) {
          const key = keys[i];
          if (raw[key] !== void 0)
            this.handleSubtitlePayload(raw[key], depth + 1);
        }
      },
      applySubtitle(role, text, end, start, messageId, replace) {
        if (text === null || text === void 0)
          return;
        const value = String(text);
        if (!value.trim() && !end)
          return;
        const nextRole = role === "user" ? "user" : "agent";
        const nextId = messageId ? String(messageId) : "";
        const current = this.subtitle || {};
        const isNew = !!replace || !!start || !current.visible || current.role !== nextRole || !!nextId && nextId !== current.messageId;
        if (isNew) {
          this.subtitle = {
            visible: true,
            role: nextRole,
            text: value,
            streaming: !end,
            messageId: nextId
          };
        } else {
          this.subtitle.text = nextRole === "user" ? value : current.text + value;
          this.subtitle.streaming = !end;
          this.subtitle.visible = true;
        }
        this.log("🎬 字幕[" + nextRole + "]", value.slice(0, 40), end ? "(end)" : "");
        if (end)
          this.scheduleSubtitleHide();
        else
          this.clearSubtitleHide();
      },
      scheduleSubtitleHide(delay = 4e3) {
        this.clearSubtitleHide();
        this.subtitleHideTimer = setTimeout(() => {
          this.subtitleHideTimer = null;
          if (this.subtitle) {
            this.subtitle.visible = false;
            this.subtitle.streaming = false;
          }
        }, delay);
      },
      clearSubtitleHide() {
        if (this.subtitleHideTimer) {
          clearTimeout(this.subtitleHideTimer);
          this.subtitleHideTimer = null;
        }
      },
      resetSubtitle() {
        this.clearSubtitleHide();
        this.subtitle = {
          visible: false,
          role: "agent",
          text: "",
          streaming: false,
          messageId: ""
        };
      },
      // ================= TTS =================
      async sendTextMsg() {
        const text = this.inputText.trim();
        if (!text)
          return;
        if (!this.agentInstanceId)
          return this.toast("请先开始通话");
        this.log("📨 发送 TTS:", text);
        try {
          await sendAgentTts(this.agentInstanceId, text);
          this.inputText = "";
          pushSubtitle({
            role: "agent",
            text,
            end: true,
            source: "tts"
          });
          this.toast("发送成功，数字人正在朗读");
        } catch (e) {
          this.log("❌ 发送 TTS 失败:", e.message);
          this.toast("发送失败");
        }
      },
      // ================= 开始通话 =================
      async startCall() {
        try {
          this.log("【开始通话】");
          await this.resumeAudioContext();
          const micOk = await this.requestMicPermission();
          if (!micOk) {
            this.toast("麦克风未授权，无法通话", 4e3);
            this.log("❌ 麦克风未授权，终止");
            return;
          }
          if (!this.engine)
            await this.initEngine();
          if (this.isRoomConnected)
            return this.toast("已经在房间内");
          this.agentStreamId = "";
          this.agentInstanceId = "";
          this.resetSubtitle();
          this.needClickPlay = false;
          this.showUnmuteBtn = false;
          this.hasPublished = false;
          this.isPublishing = false;
          this.pubStateRaw = null;
          this.lastQualityLog = 0;
          this.lastAudioBitrate = null;
          if (this.delayTimer)
            clearTimeout(this.delayTimer);
          this.log("【5】请求 token");
          const tokenRes = await getZegoToken(this.userId, this.roomId);
          this.token = tokenRes && tokenRes.data && tokenRes.data.token;
          if (!this.token)
            return this.toast("token 为空！");
          this.checkTokenPrivilege(this.token);
          this.log("【6】loginRoom");
          const zg = this.zg;
          await zg.loginRoom(this.roomId, this.token, {
            userID: this.userId,
            userName: "H5用户"
          });
          this.log("【7】loginRoom 完成");
          this.isRoomConnected = true;
          this.initZimSubtitle();
          this.log("【7.1】createZegoStream");
          const local = await this.createLocalStreamSafe();
          if (!local) {
            this.toast("本地流创建失败，无法通话", 5e3);
            this.log("❌ localStream 创建失败，中止流程");
            return;
          }
          this.log("【7.2】startPublishingStream");
          await this.startPublishAudio();
          this.log("【8】启动数字人");
          const agentRes = await startDigitalHuman({
            digital_human_id: this.digital_human_id,
            config_id: this.config_id,
            user_id: this.userId,
            room_id: this.roomId,
            user_stream_id: this.userStreamId
          });
          this.log("【后端返回】code:", agentRes.code, "| msg:", agentRes.message);
          if (agentRes.code !== 0 || !agentRes.agent_instance_id) {
            return this.toast("数字人启动失败");
          }
          this.agentInstanceId = agentRes.agent_instance_id;
          this.agentStreamId = agentRes.agent_stream_id;
          this.log("✅ agentInstanceId:", this.agentInstanceId, "| agentStreamId:", this.agentStreamId);
          this.delayTimer = setTimeout(() => {
            this.needClickPlay = true;
            this.toast("可以点击画面加载数字人", 3e3);
          }, 5e3);
        } catch (e) {
          this.log("❌ 启动通话异常:", e.message || e);
          this.toast("启动失败:" + (e.message || e), 4e3);
        }
      },
      checkTokenPrivilege(token) {
        try {
          const payloadB64 = token.split(".")[1];
          if (!payloadB64)
            return;
          const b64 = payloadB64.replace(/-/g, "+").replace(/_/g, "/");
          const json = decodeURIComponent(
            atob(b64).split("").map(
              (c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)
            ).join("")
          );
          const payload = JSON.parse(json);
          const p = payload.privilege || {};
          this.log(
            "🔑 token 权限:",
            JSON.stringify(p),
            "| login:",
            p["1"] === 1 ? "有" : "无",
            "| publish:",
            p["2"] === 1 ? "有" : "无"
          );
          if (p["2"] !== 1) {
            this.log("❌ token 没有 publish 权限");
            this.toast("token 缺 publish 权限，找后端补", 5e3);
          }
        } catch (e) {
          this.log("⚠️ token 解析失败:", e.message);
        }
      },
      // ================= 结束通话 =================
      async stopCall() {
        if (this.delayTimer) {
          clearTimeout(this.delayTimer);
          this.delayTimer = null;
        }
        const zg = this.zg || this.engine;
        try {
          if (zg && this.agentStreamId) {
            await zg.stopPlayingStream(this.agentStreamId);
            this.log("⏹ stopPlayingStream 完成");
          }
        } catch (e) {
        }
        try {
          if (zg && this.hasPublished) {
            await zg.stopPublishingStream(this.userStreamId);
            this.log("⏹ stopPublishingStream 完成");
          }
        } catch (e) {
        }
        this.hasPublished = false;
        this.isPublishing = false;
        try {
          if (this.soundLevelOn && zg && typeof zg.stopSoundLevelMonitor === "function") {
            await zg.stopSoundLevelMonitor();
            this.soundLevelOn = false;
          }
        } catch (e) {
        }
        try {
          if (this.localStream && zg && typeof zg.destroyStream === "function") {
            await zg.destroyStream(this.localStream);
            this.log("⏹ destroyStream 完成");
          } else if (this.localStream) {
            const ms = this.unwrapMediaStream(this.localStream);
            if (ms && typeof ms.getTracks === "function")
              ms.getTracks().forEach((t) => t.stop());
          }
        } catch (e) {
          this.log("⚠️ destroyStream 异常:", e.message);
        }
        this.localStream = null;
        this.videoDom = null;
        this.playStream = null;
        const container = document.getElementById("video-container");
        if (container)
          container.innerHTML = "";
        try {
          if (this.agentInstanceId && stopAgent) {
            await stopAgent(this.agentInstanceId);
            this.log("⏹ 后端数字人已释放");
          }
        } catch (e) {
        }
        if (zg) {
          try {
            await zg.logoutRoom(this.roomId);
          } catch (e) {
          }
        }
        try {
          ZegoExpressEngine$1.destroyEngine();
        } catch (e) {
        }
        this.engine = null;
        this.zg = null;
        this.subtitleBound = false;
        this.resetSubtitle();
        this.closeZimSubtitle();
        try {
          if (this.audioCtx && this.audioCtx.state !== "closed")
            await this.audioCtx.close();
        } catch (e) {
        }
        this.audioCtx = null;
        this.retryCount = 0;
        this.isRoomConnected = false;
        this.needClickPlay = false;
        this.showUnmuteBtn = false;
        this.micGranted = false;
        this.agentStreamId = "";
        this.agentInstanceId = "";
        this.inputText = "";
        this.lastQualityStats = null;
        this.lastAudioBitrate = null;
        this.debugLog = [];
        uni.showToast({
          title: "通话结束",
          icon: "none"
        });
      },
      // ================= 自检 =================
      async diagnoseMic() {
        this.log("=========== 麦克风自检 ===========");
        this.log("协议:", location.protocol, "| isSecureContext:", window.isSecureContext);
        this.log("mediaDevices:", !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia));
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const audios = devices.filter((d) => d.kind === "audioinput");
          this.log("🎤 音频输入设备数:", audios.length);
          audios.forEach((d, i) => this.log(`  [${i}] ${d.label || "(授权前无label)"}`));
        } catch (e) {
        }
        await this.requestMicPermission();
        this.log("=========== 自检结束 ===========");
      },
      async diagnosePublish() {
        this.log("=========== 推流自检 ===========");
        this.log("engine:", !!this.engine, "| zg:", !!this.zg, "| localStream:", !!this.localStream);
        this.log("hasPublished:", this.hasPublished, "| isPublishing:", this.isPublishing);
        this.log("最近推流状态:", JSON.stringify(this.pubStateRaw));
        if (this.localStream) {
          const a = this.audioTracksOf(this.localStream);
          const v = this.videoTracksOf(this.localStream);
          this.log("本地流 | 音频轨:", a.length, "| 视频轨:", v.length);
          a.forEach((t, i) => this.log(`  音频[${i}] enabled:`, t.enabled, "muted:", t.muted, "state:", t.readyState));
        } else {
          this.log("⚠️ localStream 为空");
        }
        if (this.lastQualityStats) {
          this.log(
            "📊 音频码率:",
            this.pickAudioBitrate(this.lastQualityStats),
            "kbps",
            "| 音频静音:",
            this.pickAudioMuteState(this.lastQualityStats)
          );
        } else {
          this.log("⚠️ 还没收到 publishQualityUpdate");
        }
        this.log("=========== 自检结束 ===========");
      },
      async diagnoseSoundLevel() {
        this.log("=========== 采集电平诊断 ===========");
        await this.startSoundLevelMonitor();
        if (this.soundLevelOn)
          this.log("✅ 请对着麦克风说话，观察 soundLevelUpdate");
        else
          this.log("❌ 启动失败（不影响推流）");
        this.log("=========== 诊断结束 ===========");
      },
      async diagnoseWebRTC() {
        this.log("=========== SDK 方法探查 ===========");
        if (!this.zg)
          return this.log("❌ zg 为空");
        const arr = this.collectMethods(this.zg);
        this.log("🔧 zegoWebRTC 方法数:", arr.length);
        this.log("🔧 含 stream:", arr.filter((n) => /stream/i.test(n)).join(",") || "(无)");
        this.log("=========== 探查结束 ===========");
      },
      collectMethods(obj) {
        const names = /* @__PURE__ */ new Set();
        try {
          let o = obj;
          let depth = 0;
          while (o && o !== Object.prototype && depth < 4) {
            Object.getOwnPropertyNames(o).forEach((n) => names.add(n));
            o = Object.getPrototypeOf(o);
            depth++;
          }
        } catch (e) {
        }
        return [...names].filter((n) => !n.startsWith("_") && n !== "constructor");
      }
    }
  };
  function _sfc_render$5(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", {
        class: "video-wrap",
        onClick: _cache[1] || (_cache[1] = (...args) => $options.handleClickPlay && $options.handleClickPlay(...args))
      }, [
        $data.needClickPlay ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "tip"
        }, "点击画面加载数字人")) : vue.createCommentVNode("v-if", true),
        vue.createElementVNode("view", { id: "video-container" }),
        $data.subtitle.visible ? (vue.openBlock(), vue.createElementBlock(
          "view",
          {
            key: 1,
            class: vue.normalizeClass(["subtitle", $data.subtitle.role])
          },
          [
            vue.createElementVNode(
              "view",
              { class: "subtitle-tag" },
              vue.toDisplayString($data.subtitle.role === "user" ? "我" : "数字人"),
              1
              /* TEXT */
            ),
            vue.createElementVNode("text", { class: "subtitle-text" }, [
              vue.createTextVNode(
                vue.toDisplayString($data.subtitle.text),
                1
                /* TEXT */
              ),
              $data.subtitle.streaming ? (vue.openBlock(), vue.createElementBlock("text", {
                key: 0,
                class: "subtitle-caret"
              }, "▍")) : vue.createCommentVNode("v-if", true)
            ])
          ],
          2
          /* CLASS */
        )) : vue.createCommentVNode("v-if", true),
        $data.showUnmuteBtn ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 2,
          class: "unmute-btn",
          onClick: _cache[0] || (_cache[0] = vue.withModifiers((...args) => $options.forceUnmute && $options.forceUnmute(...args), ["stop"]))
        }, " 🔊 点击开启声音 ")) : vue.createCommentVNode("v-if", true)
      ]),
      vue.createElementVNode("view", { class: "btn-row" }, [
        vue.createElementVNode("button", {
          onClick: _cache[2] || (_cache[2] = (...args) => $options.startCall && $options.startCall(...args))
        }, "开始数字人通话"),
        vue.createElementVNode("button", {
          onClick: _cache[3] || (_cache[3] = (...args) => $options.stopCall && $options.stopCall(...args))
        }, "结束通话")
      ]),
      vue.createElementVNode("view", {
        class: "btn-row",
        style: { "margin-top": "16rpx" }
      }, [
        vue.createElementVNode("button", {
          onClick: _cache[4] || (_cache[4] = (...args) => $options.diagnoseMic && $options.diagnoseMic(...args))
        }, "麦克风自检"),
        vue.createElementVNode("button", {
          onClick: _cache[5] || (_cache[5] = (...args) => $options.diagnosePublish && $options.diagnosePublish(...args))
        }, "推流自检")
      ]),
      vue.createElementVNode("view", {
        class: "btn-row",
        style: { "margin-top": "16rpx" }
      }, [
        vue.createElementVNode("button", {
          onClick: _cache[6] || (_cache[6] = (...args) => $options.diagnoseSoundLevel && $options.diagnoseSoundLevel(...args))
        }, "采集电平"),
        vue.createElementVNode("button", {
          onClick: _cache[7] || (_cache[7] = (...args) => $options.diagnoseWebRTC && $options.diagnoseWebRTC(...args))
        }, "SDK方法")
      ]),
      vue.createElementVNode("view", { class: "chat-area" }, [
        vue.withDirectives(vue.createElementVNode(
          "input",
          {
            "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => $data.inputText = $event),
            placeholder: "输入你想对数字人说的话",
            class: "chat-input"
          },
          null,
          512
          /* NEED_PATCH */
        ), [
          [vue.vModelText, $data.inputText]
        ]),
        vue.createElementVNode("button", {
          onClick: _cache[9] || (_cache[9] = (...args) => $options.sendTextMsg && $options.sendTextMsg(...args)),
          disabled: !$data.agentInstanceId
        }, "发送", 8, ["disabled"])
      ]),
      $data.debugLog.length ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "debug"
      }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.debugLog, (l, i) => {
            return vue.openBlock(), vue.createElementBlock(
              "view",
              { key: i },
              vue.toDisplayString(l),
              1
              /* TEXT */
            );
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : vue.createCommentVNode("v-if", true)
    ]);
  }
  const PagesWebHumanWebHuman = /* @__PURE__ */ _export_sfc(_sfc_main$6, [["render", _sfc_render$5], ["__scopeId", "data-v-144a7984"], ["__file", "D:/jqm-uni-app/jqm_app/pages/web-human/web-human.vue"]]);
  const SORT_OPTIONS = [
    { key: "default", label: "综合排序" },
    { key: "praise", label: "好评优先" },
    { key: "sessions", label: "连麦最多" },
    { key: "online", label: "在线最多" }
  ];
  const SKILL_OPTIONS = [
    { key: "all", label: "全部技能" },
    { key: "starry", label: "星座导师" },
    { key: "emotion", label: "情感导师" }
  ];
  const TOPIC_OPTIONS = [
    { key: "all", label: "全部问题" },
    { key: "love", label: "情感困扰" },
    { key: "career", label: "事业选择" },
    { key: "social", label: "人际关系" }
  ];
  const FILTER_OPTIONS = [
    { key: "all", label: "全部达人" },
    { key: "praise", label: "好评 100%" },
    { key: "hot", label: "连麦 1000+" }
  ];
  const _sfc_main$5 = {
    data() {
      return {
        tabIndex: 0,
        keyword: "",
        sortKey: "default",
        skill: "all",
        topic: "all",
        filterMode: "all",
        waveBars: [12, 22, 10, 32, 18, 28, 11, 36, 20, 26, 14, 30, 9, 19],
        cards: [
          {
            id: 1,
            tag: "你的专属星座导师",
            name: "晚风过境",
            level: 7,
            online: 12,
            sessions: 1301,
            praise: 100,
            type: "starry",
            status: "answering",
            topics: ["career", "social"],
            avatars: ["/static/role/role3.png", "/static/role/role1.png"]
          },
          {
            id: 2,
            tag: "你的专属情感导师",
            name: "晚风过境",
            level: 7,
            online: 12,
            sessions: 1301,
            praise: 100,
            type: "emotion",
            status: "idle",
            topics: ["love"],
            avatars: ["/static/role/role2.png", ""]
          },
          {
            id: 3,
            tag: "你的专属情感导师",
            name: "晚风过境",
            level: 7,
            online: 12,
            sessions: 1301,
            praise: 100,
            type: "emotion",
            status: "idle",
            topics: ["love", "social"],
            avatars: ["/static/role/role3.png", ""]
          },
          {
            id: 4,
            tag: "你的专属星座导师",
            name: "晚风过境",
            level: 7,
            online: 12,
            sessions: 1301,
            praise: 100,
            type: "starry",
            status: "answering",
            topics: ["career"],
            avatars: ["/static/role/role1.png", "/static/role/role3.png"]
          }
        ],
        privateCards: [
          {
            id: 101,
            name: "偷听旋律",
            role: "星座达人 | 解忧大师",
            avatar: "/static/sq/2.png",
            online: 12,
            sessions: 1301,
            praise: 100,
            days: 108,
            type: "starry",
            topics: ["love", "career"]
          },
          {
            id: 102,
            name: "偷听旋律",
            role: "星座达人 | 解忧大师",
            avatar: "/static/sq/1.png",
            online: 12,
            sessions: 1301,
            praise: 100,
            days: 108,
            type: "starry",
            topics: ["social"]
          },
          {
            id: 103,
            name: "偷听旋律",
            role: "星座达人 | 解忧大师",
            avatar: "/static/sq/4.png",
            online: 12,
            sessions: 1301,
            praise: 100,
            days: 108,
            type: "emotion",
            topics: ["love"]
          }
        ]
      };
    },
    computed: {
      sortLabel() {
        const hit = SORT_OPTIONS.find((o) => o.key === this.sortKey);
        return hit ? hit.label : SORT_OPTIONS[0].label;
      },
      skillLabel() {
        const hit = SKILL_OPTIONS.find((o) => o.key === this.skill);
        return hit && hit.key !== "all" ? hit.label : "技能";
      },
      topicLabel() {
        const hit = TOPIC_OPTIONS.find((o) => o.key === this.topic);
        return hit && hit.key !== "all" ? hit.label : "问题";
      },
      filterLabel() {
        return this.filterMode === "all" ? "筛选" : "已筛选";
      },
      visibleList() {
        const source = this.tabIndex === 1 ? this.privateCards : this.cards;
        const kw = this.keyword.trim();
        let list = source.filter((item) => {
          const hay = item.name + (item.tag || "") + (item.role || "");
          if (kw && hay.indexOf(kw) === -1)
            return false;
          if (this.skill !== "all" && item.type !== this.skill)
            return false;
          if (this.topic !== "all" && item.topics.indexOf(this.topic) === -1)
            return false;
          if (this.filterMode === "praise" && item.praise < 100)
            return false;
          if (this.filterMode === "hot" && item.sessions < 1e3)
            return false;
          return true;
        });
        if (this.sortKey === "praise") {
          list = list.slice().sort((a, b) => b.praise - a.praise || b.sessions - a.sessions);
        } else if (this.sortKey === "sessions") {
          list = list.slice().sort((a, b) => b.sessions - a.sessions);
        } else if (this.sortKey === "online") {
          list = list.slice().sort((a, b) => b.online - a.online);
        }
        return list;
      }
    },
    methods: {
      goBack() {
        const pages = getCurrentPages();
        if (pages && pages.length > 1) {
          uni.navigateBack({
            delta: 1
          });
        } else {
          uni.reLaunch({
            url: "/pages/index/index"
          });
        }
      },
      switchTab(index) {
        if (this.tabIndex === index)
          return;
        this.tabIndex = index;
        uni.hideKeyboard();
      },
      onSearchConfirm() {
        uni.hideKeyboard();
      },
      clearKeyword() {
        this.keyword = "";
      },
      resetFilters() {
        this.keyword = "";
        this.sortKey = "default";
        this.skill = "all";
        this.topic = "all";
        this.filterMode = "all";
      },
      openSheet(kind) {
        let options = SORT_OPTIONS;
        let currentKey = this.sortKey;
        let apply = (key) => {
          this.sortKey = key;
        };
        if (kind === "skill") {
          options = SKILL_OPTIONS;
          currentKey = this.skill;
          apply = (key) => {
            this.skill = key;
          };
        } else if (kind === "topic") {
          options = TOPIC_OPTIONS;
          currentKey = this.topic;
          apply = (key) => {
            this.topic = key;
          };
        } else if (kind === "filter") {
          options = FILTER_OPTIONS;
          currentKey = this.filterMode;
          apply = (key) => {
            this.filterMode = key;
          };
        }
        uni.showActionSheet({
          itemList: options.map((o) => o.key === currentKey ? o.label + "  ✓" : o.label),
          success: (res) => {
            const picked = options[res.tapIndex];
            if (picked)
              apply(picked.key);
          }
        });
      },
      ctaText(item) {
        return item.status === "answering" ? "排队连麦" : "立即连麦";
      },
      openRoom(item) {
        uni.navigateTo({
          url: "/pages/live/room?id=" + item.id
        });
      },
      connect(item) {
        this.openRoom(item);
      }
    }
  };
  function _sfc_render$4(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", { class: "status-bar" }),
      vue.createElementVNode("view", { class: "nav" }, [
        vue.createElementVNode("view", {
          class: "nav-back",
          "hover-class": "nav-back-hover",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
        }, [
          vue.createElementVNode("view", { class: "arrow-left" })
        ]),
        vue.createElementVNode("text", { class: "nav-title" }, "直播连线")
      ]),
      vue.createElementVNode("view", { class: "search-row" }, [
        vue.createElementVNode("view", { class: "live-badge" }, [
          vue.createElementVNode("text", { class: "live-txt" }, "LIVE")
        ]),
        vue.createElementVNode("view", { class: "search-box" }, [
          vue.createElementVNode("view", { class: "search-ico" }),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "search-input",
              "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => $data.keyword = $event),
              type: "text",
              "confirm-type": "search",
              placeholder: "搜索达人",
              "placeholder-class": "search-ph",
              onConfirm: _cache[2] || (_cache[2] = (...args) => $options.onSearchConfirm && $options.onSearchConfirm(...args))
            },
            null,
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ), [
            [vue.vModelText, $data.keyword]
          ]),
          $data.keyword ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 0,
            class: "search-clear",
            onClick: _cache[3] || (_cache[3] = (...args) => $options.clearKeyword && $options.clearKeyword(...args))
          }, [
            vue.createElementVNode("text", { class: "clear-txt" }, "×")
          ])) : vue.createCommentVNode("v-if", true)
        ])
      ]),
      vue.createElementVNode("view", { class: "tabs" }, [
        vue.createElementVNode(
          "view",
          {
            class: vue.normalizeClass(["tab", { on: $data.tabIndex === 0 }]),
            onClick: _cache[4] || (_cache[4] = ($event) => $options.switchTab(0))
          },
          [
            vue.createElementVNode("text", { class: "tab-txt" }, "匹配连线")
          ],
          2
          /* CLASS */
        ),
        vue.createElementVNode(
          "view",
          {
            class: vue.normalizeClass(["tab", { on: $data.tabIndex === 1 }]),
            onClick: _cache[5] || (_cache[5] = ($event) => $options.switchTab(1))
          },
          [
            vue.createElementVNode("text", { class: "tab-txt" }, "私人连线")
          ],
          2
          /* CLASS */
        )
      ]),
      vue.createElementVNode("view", { class: "filters" }, [
        vue.createElementVNode("view", {
          class: "filter",
          onClick: _cache[6] || (_cache[6] = ($event) => $options.openSheet("sort"))
        }, [
          vue.createElementVNode(
            "text",
            { class: "filter-txt strong" },
            vue.toDisplayString($options.sortLabel),
            1
            /* TEXT */
          )
        ]),
        vue.createElementVNode(
          "view",
          {
            class: vue.normalizeClass(["filter", { active: $data.skill !== "all" }]),
            onClick: _cache[7] || (_cache[7] = ($event) => $options.openSheet("skill"))
          },
          [
            vue.createElementVNode(
              "text",
              { class: "filter-txt" },
              vue.toDisplayString($options.skillLabel),
              1
              /* TEXT */
            ),
            vue.createElementVNode("view", { class: "chevron" })
          ],
          2
          /* CLASS */
        ),
        vue.createElementVNode(
          "view",
          {
            class: vue.normalizeClass(["filter", { active: $data.topic !== "all" }]),
            onClick: _cache[8] || (_cache[8] = ($event) => $options.openSheet("topic"))
          },
          [
            vue.createElementVNode(
              "text",
              { class: "filter-txt" },
              vue.toDisplayString($options.topicLabel),
              1
              /* TEXT */
            ),
            vue.createElementVNode("view", { class: "chevron" })
          ],
          2
          /* CLASS */
        ),
        vue.createElementVNode(
          "view",
          {
            class: vue.normalizeClass(["filter", { active: $data.filterMode !== "all" }]),
            onClick: _cache[9] || (_cache[9] = ($event) => $options.openSheet("filter"))
          },
          [
            vue.createElementVNode(
              "text",
              { class: "filter-txt" },
              vue.toDisplayString($options.filterLabel),
              1
              /* TEXT */
            ),
            vue.createElementVNode("view", { class: "chevron" })
          ],
          2
          /* CLASS */
        )
      ]),
      $data.tabIndex === 0 && $options.visibleList.length ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "grid"
      }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($options.visibleList, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "card",
              key: item.id
            }, [
              vue.createElementVNode("view", { class: "card-top" }, [
                vue.createElementVNode(
                  "text",
                  { class: "card-tag" },
                  vue.toDisplayString(item.tag),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode("view", { class: "card-online" }, [
                  vue.createElementVNode("view", { class: "person-ico" }),
                  vue.createElementVNode(
                    "text",
                    { class: "online-num" },
                    vue.toDisplayString(item.online),
                    1
                    /* TEXT */
                  )
                ])
              ]),
              vue.createElementVNode("view", { class: "voice-row" }, [
                vue.createElementVNode("view", { class: "avatar" }, [
                  item.avatars[0] ? (vue.openBlock(), vue.createElementBlock("image", {
                    key: 0,
                    class: "avatar-img",
                    src: item.avatars[0],
                    mode: "aspectFill"
                  }, null, 8, ["src"])) : (vue.openBlock(), vue.createElementBlock("view", {
                    key: 1,
                    class: "ghost"
                  }, [
                    vue.createElementVNode("view", { class: "ghost-head" }),
                    vue.createElementVNode("view", { class: "ghost-body" })
                  ]))
                ]),
                vue.createElementVNode("view", { class: "wave" }, [
                  vue.createElementVNode("view", { class: "wave-bars" }, [
                    (vue.openBlock(true), vue.createElementBlock(
                      vue.Fragment,
                      null,
                      vue.renderList($data.waveBars, (h, i) => {
                        return vue.openBlock(), vue.createElementBlock(
                          "view",
                          {
                            class: "bar",
                            key: i,
                            style: vue.normalizeStyle({ height: h + "rpx", animationDelay: i * 0.07 + "s" })
                          },
                          null,
                          4
                          /* STYLE */
                        );
                      }),
                      128
                      /* KEYED_FRAGMENT */
                    ))
                  ]),
                  vue.createElementVNode(
                    "text",
                    {
                      class: vue.normalizeClass(["wave-label", { idle: item.status === "idle" }])
                    },
                    vue.toDisplayString(item.status === "answering" ? "解答中" : "空闲中"),
                    3
                    /* TEXT, CLASS */
                  )
                ]),
                vue.createElementVNode("view", { class: "avatar" }, [
                  item.avatars[1] ? (vue.openBlock(), vue.createElementBlock("image", {
                    key: 0,
                    class: "avatar-img",
                    src: item.avatars[1],
                    mode: "aspectFill"
                  }, null, 8, ["src"])) : (vue.openBlock(), vue.createElementBlock("view", {
                    key: 1,
                    class: "ghost"
                  }, [
                    vue.createElementVNode("view", { class: "ghost-head" }),
                    vue.createElementVNode("view", { class: "ghost-body" })
                  ]))
                ])
              ]),
              vue.createElementVNode("view", { class: "name-row" }, [
                vue.createElementVNode(
                  "text",
                  { class: "name" },
                  vue.toDisplayString(item.name),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "text",
                  { class: "level" },
                  "lv." + vue.toDisplayString(item.level),
                  1
                  /* TEXT */
                )
              ]),
              vue.createElementVNode("view", { class: "stats" }, [
                vue.createElementVNode("view", { class: "stat" }, [
                  vue.createElementVNode("text", { class: "stat-label" }, "近期连麦"),
                  vue.createElementVNode(
                    "text",
                    { class: "stat-num" },
                    vue.toDisplayString(item.sessions),
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode("view", { class: "stat" }, [
                  vue.createElementVNode("text", { class: "stat-label" }, "近期好评"),
                  vue.createElementVNode(
                    "text",
                    { class: "stat-num" },
                    vue.toDisplayString(item.praise) + "%",
                    1
                    /* TEXT */
                  )
                ])
              ]),
              vue.createElementVNode("view", {
                class: "cta",
                "hover-class": "cta-hover",
                onClick: ($event) => $options.connect(item)
              }, [
                vue.createElementVNode("view", { class: "call-ico" }, [
                  vue.createElementVNode("view", { class: "dot" }),
                  vue.createElementVNode("view", { class: "dot" }),
                  vue.createElementVNode("view", { class: "dot" })
                ]),
                vue.createElementVNode(
                  "text",
                  { class: "cta-txt" },
                  vue.toDisplayString($options.ctaText(item)),
                  1
                  /* TEXT */
                )
              ], 8, ["onClick"])
            ]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : vue.createCommentVNode("v-if", true),
      $data.tabIndex === 1 && $options.visibleList.length ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 1,
        class: "private-list"
      }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($options.visibleList, (item) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "pcard",
              key: item.id,
              "hover-class": "pcard-hover",
              onClick: ($event) => $options.openRoom(item)
            }, [
              vue.createElementVNode("view", { class: "pcard-top" }, [
                vue.createElementVNode("view", { class: "pcard-avatar" }, [
                  vue.createElementVNode("image", {
                    class: "pcard-img",
                    src: item.avatar,
                    mode: "aspectFill"
                  }, null, 8, ["src"]),
                  vue.createElementVNode("view", { class: "pcard-dot" })
                ]),
                vue.createElementVNode("view", { class: "pcard-info" }, [
                  vue.createElementVNode(
                    "text",
                    { class: "pcard-name" },
                    vue.toDisplayString(item.name),
                    1
                    /* TEXT */
                  ),
                  vue.createElementVNode(
                    "text",
                    { class: "pcard-role" },
                    vue.toDisplayString(item.role),
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode("view", {
                  class: "pcard-chat",
                  "hover-class": "pcard-chat-hover",
                  onClick: vue.withModifiers(($event) => $options.openRoom(item), ["stop"])
                }, [
                  vue.createElementVNode("view", { class: "chat-ico" }, [
                    vue.createElementVNode("view", { class: "chat-dot" }),
                    vue.createElementVNode("view", { class: "chat-dot" }),
                    vue.createElementVNode("view", { class: "chat-dot" })
                  ])
                ], 8, ["onClick"])
              ]),
              vue.createElementVNode("view", { class: "pcard-tags" }, [
                vue.createElementVNode("view", { class: "ptag" }, [
                  vue.createElementVNode("text", { class: "ptag-k" }, "近期连麦"),
                  vue.createElementVNode(
                    "text",
                    { class: "ptag-v" },
                    vue.toDisplayString(item.sessions),
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode("view", { class: "ptag" }, [
                  vue.createElementVNode("text", { class: "ptag-k" }, "近期好评"),
                  vue.createElementVNode(
                    "text",
                    { class: "ptag-v" },
                    vue.toDisplayString(item.praise) + "%",
                    1
                    /* TEXT */
                  )
                ]),
                vue.createElementVNode("view", { class: "ptag" }, [
                  vue.createElementVNode("text", { class: "ptag-k" }, "入住平台"),
                  vue.createElementVNode(
                    "text",
                    { class: "ptag-v" },
                    vue.toDisplayString(item.days) + "天",
                    1
                    /* TEXT */
                  )
                ])
              ])
            ], 8, ["onClick"]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ])) : vue.createCommentVNode("v-if", true),
      !$options.visibleList.length ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 2,
        class: "empty"
      }, [
        vue.createElementVNode("view", { class: "empty-ico" }, [
          vue.createElementVNode("view", { class: "empty-lens" })
        ]),
        vue.createElementVNode("text", { class: "empty-title" }, "没有找到匹配的达人"),
        vue.createElementVNode("text", { class: "empty-sub" }, "换个关键词，或调整筛选条件试试"),
        vue.createElementVNode("view", {
          class: "empty-btn",
          "hover-class": "empty-btn-hover",
          onClick: _cache[10] || (_cache[10] = (...args) => $options.resetFilters && $options.resetFilters(...args))
        }, [
          vue.createElementVNode("text", { class: "empty-btn-txt" }, "重置筛选")
        ])
      ])) : vue.createCommentVNode("v-if", true)
    ]);
  }
  const PagesLiveLive = /* @__PURE__ */ _export_sfc(_sfc_main$5, [["render", _sfc_render$4], ["__scopeId", "data-v-4934862e"], ["__file", "D:/jqm-uni-app/jqm_app/pages/live/live.vue"]]);
  const _imports_0$1 = "/static/live/live_group_1410112206.png";
  const _imports_1$1 = "/static/live/live_group_1410112330.png";
  const SEED_MESSAGES$1 = [
    {
      id: "seed_1",
      text: "玩***风：当然可以啊！有什么想问的！"
    },
    {
      id: "seed_2",
      text: "玩***风：当然可以啊！有什么想问的！"
    },
    {
      id: "seed_3",
      text: "玩***风：当然可以啊！有什么想问的！"
    }
  ];
  const _sfc_main$4 = {
    data() {
      return {
        followed: false,
        roomID: "live_room_1001",
        connection: "idle",
        sayText: "",
        me: null,
        offStatus: null,
        offMessage: null,
        tutor: {
          nick: "小晚～",
          hostRole: "情感导师",
          avatar: "/static/sq/2.png",
          stageAvatar: "/static/role/role3.png",
          guestAvatar: "/static/role/role1.png",
          stageName: "晚风过境",
          guestName: "有***甜",
          online: 12
        },
        cats: [
          {
            name: "星盘",
            icon: "/static/live/live_image_248.png"
          },
          {
            name: "星座",
            icon: "/static/live/live_image_248_1.png"
          },
          {
            name: "生辰",
            icon: "/static/live/live_image_248_2.png"
          },
          {
            name: "合盘",
            icon: "/static/live/live_image_248_3.png"
          },
          {
            name: "紫微",
            icon: "/static/live/live_image_248_4.png"
          },
          {
            name: "智能",
            icon: "/static/live/live_image_248_5.png"
          }
        ],
        messages: SEED_MESSAGES$1.slice()
      };
    },
    onLoad(options) {
      if (options && options.roomId)
        this.roomID = String(options.roomId);
      else if (options && options.id)
        this.roomID = "live_room_" + options.id;
      this.bindZim();
    },
    onUnload() {
      if (this.offStatus)
        this.offStatus();
      if (this.offMessage)
        this.offMessage();
      leaveZimRoom(this.roomID);
    },
    methods: {
      bindZim() {
        this.me = getZimUser();
        this.offStatus = onZimStatus((state) => {
          this.connection = state;
        });
        this.offMessage = onZimMessage((msg) => {
          if (msg.conversationType !== ZIM_CONV.ROOM)
            return;
          if (msg.conversationID !== this.roomID)
            return;
          if (msg.direction === 1)
            return;
          const text = typeof msg.message === "string" ? msg.message : "";
          if (!text)
            return;
          const who = msg.senderUserID === this.me.userID ? "我" : "用户" + String(msg.senderUserID || "").slice(-4);
          this.messages.push({
            id: msg.messageID || "m_" + Date.now() + "_" + Math.random(),
            text: who + "：" + text,
            mine: msg.senderUserID === this.me.userID
          });
          if (this.messages.length > 100)
            this.messages.splice(0, this.messages.length - 100);
        });
        ensureZimLogin().then(() => enterZimRoom(this.roomID)).then(() => {
          this.connection = "connected";
          this.messages = this.messages.filter((m) => !String(m.id).startsWith("seed_"));
        }).catch((err) => {
          formatAppLog("warn", "at pages/live/room.vue:222", "[zim] room connect failed", err);
          this.connection = "local";
        });
      },
      sendSay() {
        const text = this.sayText.trim();
        if (!text)
          return;
        this.sayText = "";
        const local = {
          id: "local_" + Date.now(),
          text: "我：" + text,
          mine: true
        };
        this.messages.push(local);
        if (this.connection !== "connected") {
          uni.showToast({
            title: "本地模式：消息未发送到即构",
            icon: "none"
          });
          return;
        }
        sendZimText(text, this.roomID, ZIM_CONV.ROOM).catch((err) => {
          formatAppLog("warn", "at pages/live/room.vue:244", "[zim] room send failed", err);
          uni.showToast({
            title: "发送失败，请重试",
            icon: "none"
          });
        });
      },
      goBack() {
        const pages = getCurrentPages();
        if (pages && pages.length > 1) {
          uni.navigateBack({
            delta: 1
          });
        } else {
          uni.reLaunch({
            url: "/pages/live/live"
          });
        }
      },
      toggleFollow() {
        this.followed = !this.followed;
        uni.showToast({
          title: this.followed ? "已关注" : "已取消关注",
          icon: "none"
        });
      },
      pickCat(cat) {
        uni.showToast({
          title: cat.name + " 话题",
          icon: "none"
        });
      },
      sendGift() {
        uni.showToast({
          title: "礼物面板开发中",
          icon: "none"
        });
      },
      goAsk(type) {
        uni.navigateTo({
          url: "/pages/live/ask?type=" + type
        });
      }
    }
  };
  function _sfc_render$3(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", { class: "status-bar" }),
      vue.createElementVNode("view", { class: "nav" }, [
        vue.createElementVNode("view", {
          class: "back",
          "hover-class": "back-hover",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
        }, [
          vue.createElementVNode("view", { class: "arrow" })
        ]),
        vue.createElementVNode("view", { class: "host" }, [
          vue.createElementVNode("image", {
            class: "host-avatar",
            src: $data.tutor.avatar,
            mode: "aspectFill"
          }, null, 8, ["src"]),
          vue.createElementVNode("view", { class: "host-info" }, [
            vue.createElementVNode(
              "text",
              { class: "host-name" },
              vue.toDisplayString($data.tutor.nick),
              1
              /* TEXT */
            ),
            vue.createElementVNode(
              "text",
              { class: "host-role" },
              vue.toDisplayString($data.tutor.hostRole),
              1
              /* TEXT */
            )
          ]),
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["follow", { on: $data.followed }]),
              "hover-class": "follow-hover",
              onClick: _cache[1] || (_cache[1] = (...args) => $options.toggleFollow && $options.toggleFollow(...args))
            },
            [
              vue.createElementVNode(
                "text",
                { class: "follow-txt" },
                vue.toDisplayString($data.followed ? "已关注" : "关注"),
                1
                /* TEXT */
              )
            ],
            2
            /* CLASS */
          )
        ]),
        vue.createElementVNode("view", { class: "nav-right" }, [
          vue.createElementVNode("view", { class: "mini-person" }),
          vue.createElementVNode(
            "text",
            { class: "mini-num" },
            vue.toDisplayString($data.tutor.online),
            1
            /* TEXT */
          ),
          vue.createElementVNode("text", { class: "share" }, "↗")
        ])
      ]),
      vue.createElementVNode("view", { class: "stage" }, [
        vue.createElementVNode("view", { class: "stage-blob" }),
        vue.createElementVNode("view", { class: "stage-row" }, [
          vue.createElementVNode("view", { class: "stage-avatar" }, [
            vue.createElementVNode("image", {
              class: "stage-img",
              src: $data.tutor.stageAvatar,
              mode: "aspectFill"
            }, null, 8, ["src"])
          ]),
          vue.createElementVNode("view", { class: "wave-wrap" }, [
            vue.createElementVNode("image", {
              class: "stage-wave",
              src: _imports_0$1,
              mode: "widthFix"
            })
          ]),
          vue.createElementVNode("view", { class: "stage-avatar" }, [
            vue.createElementVNode("image", {
              class: "stage-img",
              src: $data.tutor.guestAvatar,
              mode: "aspectFill"
            }, null, 8, ["src"])
          ])
        ]),
        vue.createElementVNode("view", { class: "stage-names" }, [
          vue.createElementVNode("view", { class: "sn-left" }, [
            vue.createElementVNode(
              "text",
              { class: "sn-name" },
              vue.toDisplayString($data.tutor.stageName),
              1
              /* TEXT */
            ),
            vue.createElementVNode("text", { class: "sn-lv" }, "lv.7")
          ]),
          vue.createElementVNode(
            "text",
            { class: "sn-right" },
            vue.toDisplayString($data.tutor.guestName),
            1
            /* TEXT */
          )
        ]),
        vue.createElementVNode("view", { class: "stage-tags" }, [
          vue.createElementVNode("view", { class: "stag" }, [
            vue.createElementVNode("text", { class: "stag-k" }, "近期连麦"),
            vue.createElementVNode("text", { class: "stag-v" }, "1301")
          ]),
          vue.createElementVNode("view", { class: "stag" }, [
            vue.createElementVNode("text", { class: "stag-k" }, "近期好评"),
            vue.createElementVNode("text", { class: "stag-v" }, "100%")
          ]),
          vue.createElementVNode("view", { class: "stag" }, [
            vue.createElementVNode("text", { class: "stag-k" }, "入住平台"),
            vue.createElementVNode("text", { class: "stag-v" }, "108天")
          ]),
          vue.createElementVNode("view", { class: "seat" }, [
            vue.createElementVNode("text", { class: "seat-num" }, "1"),
            vue.createElementVNode("text", { class: "seat-txt" }, "麦序")
          ])
        ])
      ]),
      vue.createElementVNode("scroll-view", {
        class: "cats",
        "scroll-x": "",
        "show-scrollbar": false
      }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.cats, (c) => {
            return vue.openBlock(), vue.createElementBlock("view", {
              class: "cat",
              key: c.name,
              "hover-class": "cat-hover",
              onClick: ($event) => $options.pickCat(c)
            }, [
              vue.createElementVNode("image", {
                class: "cat-ico",
                src: c.icon,
                mode: "aspectFit"
              }, null, 8, ["src"]),
              vue.createElementVNode(
                "text",
                { class: "cat-name" },
                vue.toDisplayString(c.name),
                1
                /* TEXT */
              )
            ], 8, ["onClick"]);
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "talk" }, [
        $data.connection === "connected" ? (vue.openBlock(), vue.createElementBlock("text", {
          key: 0,
          class: "talk-state ok"
        }, "已连接即构 IM · 公屏实时同步")) : $data.connection === "local" ? (vue.openBlock(), vue.createElementBlock("text", {
          key: 1,
          class: "talk-state off"
        }, "本地模式 · 未连接即构 IM")) : vue.createCommentVNode("v-if", true),
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.messages, (m, i) => {
            return vue.openBlock(), vue.createElementBlock(
              "view",
              {
                class: vue.normalizeClass(["bubble", { mine: m.mine }]),
                key: m.id || i
              },
              [
                vue.createElementVNode(
                  "text",
                  { class: "bubble-txt" },
                  vue.toDisplayString(m.text),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            );
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", {
        class: "gift",
        "hover-class": "gift-hover",
        onClick: _cache[2] || (_cache[2] = (...args) => $options.sendGift && $options.sendGift(...args))
      }, [
        vue.createElementVNode("image", {
          class: "gift-img",
          src: _imports_1$1,
          mode: "aspectFill"
        })
      ]),
      vue.createElementVNode("view", { class: "bottom" }, [
        vue.createElementVNode("view", { class: "share-box" }, [
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "share-input",
              "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => $data.sayText = $event),
              "confirm-type": "send",
              placeholder: "分享点什么…",
              "placeholder-class": "share-ph",
              onConfirm: _cache[4] || (_cache[4] = (...args) => $options.sendSay && $options.sendSay(...args))
            },
            null,
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ), [
            [vue.vModelText, $data.sayText]
          ]),
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["share-send", { on: $data.sayText.trim() }]),
              onClick: _cache[5] || (_cache[5] = (...args) => $options.sendSay && $options.sendSay(...args))
            },
            [
              vue.createElementVNode("view", { class: "send-arrow" })
            ],
            2
            /* CLASS */
          )
        ]),
        vue.createElementVNode("view", {
          class: "conn private",
          "hover-class": "conn-hover",
          onClick: _cache[6] || (_cache[6] = ($event) => $options.goAsk("private"))
        }, [
          vue.createElementVNode("view", { class: "mic" }),
          vue.createElementVNode("text", { class: "conn-txt" }, "私人连线")
        ]),
        vue.createElementVNode("view", {
          class: "conn public",
          "hover-class": "conn-hover",
          onClick: _cache[7] || (_cache[7] = ($event) => $options.goAsk("public"))
        }, [
          vue.createElementVNode("view", { class: "mic" }),
          vue.createElementVNode("text", { class: "conn-txt" }, "公开连线")
        ])
      ])
    ]);
  }
  const PagesLiveRoom = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["render", _sfc_render$3], ["__scopeId", "data-v-183f18b7"], ["__file", "D:/jqm-uni-app/jqm_app/pages/live/room.vue"]]);
  const _imports_0 = "/static/sq/2.png";
  const TEXT_RULES = [
    "形式：一对一私信文字解答，仅限约定主题。",
    "付费：需在平台内全额支付【金额】元，咨询关系才成立；不接受私下转账。",
    "时效：顾问在【24】小时内发出首次回复，首次回复后【7】天内为有效沟通期。",
    "提问：一次说清背景、已尝试的做法、想解决什么，尽量在【300】字以内；材料一次传齐。",
    "条数：有效期内双方合计不超过【x】条；不代做文件、不逐条改稿、不接新主题。",
    "取消：开始前【24】小时以上取消全额退款，【24】小时内退【50】%；顾问首次回复后取消不予退款。",
    "规范：禁止辱骂、骚扰、涉黄涉暴及索要私人联系方式；违规可终止服务且不退款。",
    "隐私：会话内容双方均不得外传；平台在【x】个月后清理记录。",
    "边界：仅提供经验建议，不构成医疗、法律、投资、心理治疗等专业意见，也不对决定结果负责。"
  ];
  const VOICE_RULES = [
    "形式：一对一实时通话，单次【30/45/60】分钟，开始即计时、不暂停；仅限约定主题。",
    "付费：在平台内全额支付【金额】元；开始前【2】小时由顾问发送接入方式。",
    "接入：提前【5】分钟上线测试设备；迟到【10】分钟视为爽约，不退款；顾问迟到超【10】分钟，可全额退款或免费改期。",
    "环境：安静、无第三方在场，戴耳机；通话中不录音、录像、投屏、公放。",
    "中断：用户侧原因累计超【10】分钟不补时；顾问侧原因按中断时长延长补时。",
    "取消：开始前【24】小时以上全额退款，【24】小时内退【50】%，开始后取消按挂断不退款。",
    "规范：不越范围沟通约定，不索要私人联系方式，不私下见面；导流骚扰可立即终止通话且不退款。",
    "隐私：通话内容保密；平台不保存录音，仅保留时长与接入记录用于争议处理。",
    "边界：同文字咨询，仅经验性建议，不承担专业意见责任。",
    "未成年：未满【18】周岁需监护人同意方可预约。"
  ];
  const _sfc_main$3 = {
    data() {
      return {
        mode: "text",
        question: "",
        voice: "original",
        pay: "alipay",
        type: "private",
        pays: [
          {
            key: "alipay",
            name: "支付宝",
            icon: "/static/live/live_frame_6.png"
          },
          {
            key: "wechat",
            name: "微信",
            icon: "/static/live/live_vector_1.png"
          },
          {
            key: "unionpay",
            name: "云闪付",
            icon: "/static/live/live_frame_7.png"
          }
        ],
        textRules: TEXT_RULES,
        voiceRules: VOICE_RULES
      };
    },
    computed: {
      rules() {
        return this.mode === "text" ? this.textRules : this.voiceRules;
      },
      amount() {
        return this.mode === "text" ? "68" : "128";
      }
    },
    onLoad(options) {
      if (options && options.type)
        this.type = options.type;
    },
    methods: {
      goBack() {
        const pages = getCurrentPages();
        if (pages && pages.length > 1) {
          uni.navigateBack({
            delta: 1
          });
        } else {
          uni.reLaunch({
            url: "/pages/live/live"
          });
        }
      },
      submit() {
        if (this.mode === "text" && !this.question.trim()) {
          uni.showToast({
            title: "请先输入想问的问题",
            icon: "none"
          });
          return;
        }
        uni.showModal({
          title: "确认支付",
          content: `支付 ¥${this.amount} 后${this.mode === "text" ? "进入文字沟通" : "等待顾问接入语音"}`,
          confirmText: "去支付",
          success: (res) => {
            if (!res.confirm)
              return;
            uni.showToast({
              title: "支付成功",
              icon: "none"
            });
            setTimeout(() => {
              uni.redirectTo({
                url: this.mode === "text" ? "/pages/live/chat" : "/pages/live/call"
              });
            }, 300);
          }
        });
      }
    }
  };
  function _sfc_render$2(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", { class: "status-bar" }),
      vue.createElementVNode("view", { class: "nav" }, [
        vue.createElementVNode("view", {
          class: "back",
          "hover-class": "back-hover",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
        }, [
          vue.createElementVNode("view", { class: "arrow" })
        ]),
        vue.createElementVNode("text", { class: "nav-title" }, "连线提问")
      ]),
      vue.createElementVNode("view", { class: "tutor" }, [
        vue.createElementVNode("view", { class: "tutor-avatar" }, [
          vue.createElementVNode("image", {
            class: "tutor-img",
            src: _imports_0,
            mode: "aspectFill"
          }),
          vue.createElementVNode("view", { class: "tutor-dot" })
        ]),
        vue.createElementVNode("view", { class: "tutor-main" }, [
          vue.createElementVNode("text", { class: "tutor-name" }, "偷听旋律"),
          vue.createElementVNode("text", { class: "tutor-role" }, "星座达人 | 解忧大师")
        ]),
        vue.createElementVNode("view", { class: "tutor-tags" }, [
          vue.createElementVNode("view", { class: "ttag" }, [
            vue.createElementVNode("text", { class: "ttag-k" }, "近期连麦"),
            vue.createElementVNode("text", { class: "ttag-v" }, "1301")
          ]),
          vue.createElementVNode("view", { class: "ttag" }, [
            vue.createElementVNode("text", { class: "ttag-k" }, "近期好评"),
            vue.createElementVNode("text", { class: "ttag-v" }, "100%")
          ]),
          vue.createElementVNode("view", { class: "ttag" }, [
            vue.createElementVNode("text", { class: "ttag-k" }, "入住平台"),
            vue.createElementVNode("text", { class: "ttag-v" }, "108天")
          ])
        ])
      ]),
      vue.createElementVNode("view", { class: "panel" }, [
        vue.createElementVNode("view", { class: "tabs" }, [
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["tab", { on: $data.mode === "text" }]),
              onClick: _cache[1] || (_cache[1] = ($event) => $data.mode = "text")
            },
            [
              vue.createElementVNode("text", { class: "tab-txt" }, "文字沟通")
            ],
            2
            /* CLASS */
          ),
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["tab", { on: $data.mode === "voice" }]),
              onClick: _cache[2] || (_cache[2] = ($event) => $data.mode = "voice")
            },
            [
              vue.createElementVNode("text", { class: "tab-txt" }, "语音沟通")
            ],
            2
            /* CLASS */
          )
        ]),
        $data.mode === "text" ? (vue.openBlock(), vue.createElementBlock("view", {
          key: 0,
          class: "question"
        }, [
          vue.withDirectives(vue.createElementVNode(
            "textarea",
            {
              class: "q-input",
              "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => $data.question = $event),
              maxlength: "300",
              placeholder: "/请输入问题",
              "placeholder-class": "q-ph"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $data.question]
          ])
        ])) : (vue.openBlock(), vue.createElementBlock("view", {
          key: 1,
          class: "voice"
        }, [
          vue.createElementVNode("text", { class: "voice-label" }, "声音"),
          vue.createElementVNode("view", { class: "voices" }, [
            vue.createElementVNode(
              "view",
              {
                class: vue.normalizeClass(["voice-item", { on: $data.voice === "original" }]),
                onClick: _cache[4] || (_cache[4] = ($event) => $data.voice = "original")
              },
              [
                vue.createElementVNode("text", { class: "voice-txt" }, "原声")
              ],
              2
              /* CLASS */
            ),
            vue.createElementVNode(
              "view",
              {
                class: vue.normalizeClass(["voice-item", { on: $data.voice === "female" }]),
                onClick: _cache[5] || (_cache[5] = ($event) => $data.voice = "female")
              },
              [
                vue.createElementVNode("text", { class: "voice-txt" }, "女声")
              ],
              2
              /* CLASS */
            ),
            vue.createElementVNode(
              "view",
              {
                class: vue.normalizeClass(["voice-item", { on: $data.voice === "male" }]),
                onClick: _cache[6] || (_cache[6] = ($event) => $data.voice = "male")
              },
              [
                vue.createElementVNode("text", { class: "voice-txt" }, "男声")
              ],
              2
              /* CLASS */
            )
          ])
        ])),
        vue.createElementVNode("view", { class: "sec" }, [
          vue.createElementVNode(
            "text",
            { class: "sec-txt" },
            vue.toDisplayString($data.mode === "text" ? "支付方式" : "结算方式"),
            1
            /* TEXT */
          ),
          $data.mode === "voice" ? (vue.openBlock(), vue.createElementBlock("text", {
            key: 0,
            class: "sec-sub"
          }, "（根据连线时长实时结算）")) : vue.createCommentVNode("v-if", true)
        ]),
        vue.createElementVNode("view", { class: "pay-card" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($data.pays, (p) => {
              return vue.openBlock(), vue.createElementBlock("view", {
                class: "pay-row",
                key: p.key,
                "hover-class": "pay-hover",
                onClick: ($event) => $data.pay = p.key
              }, [
                vue.createElementVNode("image", {
                  class: "pay-ico",
                  src: p.icon,
                  mode: "aspectFit"
                }, null, 8, ["src"]),
                vue.createElementVNode(
                  "text",
                  { class: "pay-name" },
                  vue.toDisplayString(p.name),
                  1
                  /* TEXT */
                ),
                vue.createElementVNode(
                  "view",
                  {
                    class: vue.normalizeClass(["radio", { on: $data.pay === p.key }])
                  },
                  [
                    $data.pay === p.key ? (vue.openBlock(), vue.createElementBlock("view", {
                      key: 0,
                      class: "radio-check"
                    })) : vue.createCommentVNode("v-if", true)
                  ],
                  2
                  /* CLASS */
                )
              ], 8, ["onClick"]);
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ]),
        vue.createElementVNode(
          "text",
          { class: "sec-txt rules-title" },
          vue.toDisplayString($data.mode === "text" ? "文字沟通须知" : "语音沟通须知"),
          1
          /* TEXT */
        ),
        vue.createElementVNode("view", { class: "rules" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($options.rules, (r, i) => {
              return vue.openBlock(), vue.createElementBlock(
                "text",
                {
                  class: "rule",
                  key: i
                },
                vue.toDisplayString(i + 1) + ". " + vue.toDisplayString(r),
                1
                /* TEXT */
              );
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ]),
      vue.createElementVNode("view", { class: "footer" }, [
        vue.createElementVNode("view", {
          class: "submit",
          "hover-class": "submit-hover",
          onClick: _cache[7] || (_cache[7] = (...args) => $options.submit && $options.submit(...args))
        }, [
          vue.createElementVNode(
            "text",
            { class: "submit-txt" },
            vue.toDisplayString($data.mode === "text" ? "立即连线" : "立即私人连线"),
            1
            /* TEXT */
          )
        ])
      ])
    ]);
  }
  const PagesLiveAsk = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["render", _sfc_render$2], ["__scopeId", "data-v-828bb974"], ["__file", "D:/jqm-uni-app/jqm_app/pages/live/ask.vue"]]);
  const SEED_MESSAGES = [
    {
      id: "seed_1",
      from: "left",
      text: "你好，我是本次文字咨询的顾问，服务期【7】天，有效期内的提问我会在【24】小时内回复。先说说你现在的情况，以及最想解决的那一个问题。"
    },
    {
      id: "seed_2",
      from: "right",
      text: "我和对象在一起两年，最近半年总吵架，吵完就冷战，谁也不找谁，最长一次冷了五天。我现在不确定是该继续磨合，还是该分开。我最想弄清楚的是：我们是真的不合适，还是只是不会吵架？"
    },
    {
      id: "seed_3",
      from: "left",
      text: "先不急定性。请你补充三点：第一，最近一次吵架的具体经过，谁先起的头、因为什么事、说了什么；第二，冷战期间你们各自的反应，是等着对方先开口，还是真的不想再联系；第三，除了吵架，这半年里让你觉得还不错的具体片段有哪些。"
    }
  ];
  const STATUS_TEXT = {
    idle: "连接中",
    connecting: "连接中",
    connected: "在线",
    reconnecting: "重连中",
    local: "本地模式"
  };
  const _sfc_main$2 = {
    data() {
      return {
        peerName: "偷听旋律",
        peerID: "tutor_101",
        convID: "tutor_101",
        connection: "idle",
        me: null,
        inputText: "",
        sending: false,
        historyLoaded: false,
        historyLoading: false,
        messages: SEED_MESSAGES.slice(),
        duration: "04:14",
        seconds: 254,
        timer: null,
        offStatus: null,
        offMessage: null
      };
    },
    computed: {
      statusText() {
        return STATUS_TEXT[this.connection] || "连接中";
      },
      statusClass() {
        if (this.connection === "connected")
          return "ok";
        if (this.connection === "local")
          return "off";
        return "wait";
      }
    },
    onLoad(options) {
      if (options && options.peerId) {
        this.peerID = String(options.peerId);
        this.convID = this.peerID;
      }
      if (options && options.peerName) {
        this.peerName = decodeURIComponent(options.peerName);
      }
      this.startTimer();
      this.bindZim();
    },
    onUnload() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      if (this.offStatus)
        this.offStatus();
      if (this.offMessage)
        this.offMessage();
    },
    methods: {
      startTimer() {
        this.timer = setInterval(() => {
          this.seconds += 1;
          const m = Math.floor(this.seconds / 60);
          const s = this.seconds % 60;
          this.duration = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
        }, 1e3);
      },
      bindZim() {
        this.me = getZimUser();
        this.offStatus = onZimStatus((state) => {
          this.connection = state;
          if (state === "connected" && !this.historyLoaded && !this.historyLoading) {
            this.loadHistory();
          }
        });
        this.offMessage = onZimMessage((msg) => {
          if (msg.conversationType !== ZIM_CONV.PEER)
            return;
          if (msg.conversationID !== this.convID)
            return;
          if (msg.direction === 1)
            return;
          this.appendServerMessage(msg);
        });
        ensureZimLogin().then(() => {
          this.connection = "connected";
          this.loadHistory();
        }).catch(() => {
          this.connection = "local";
          this.messages = SEED_MESSAGES.slice();
        });
      },
      loadHistory() {
        if (this.historyLoading)
          return;
        this.historyLoading = true;
        queryZimHistory(this.convID, ZIM_CONV.PEER, 30).then((list) => {
          const mapped = list.map(this.normalizeMessage).filter(Boolean);
          this.messages = mapped;
          this.historyLoaded = true;
          this.scrollToBottom();
        }).catch((err) => {
          formatAppLog("warn", "at pages/live/chat.vue:203", "[zim] history failed", err);
        }).then(() => {
          this.historyLoading = false;
        });
      },
      normalizeMessage(msg) {
        const text = typeof msg.message === "string" ? msg.message : msg.message && msg.message.message || "";
        if (!text)
          return null;
        return {
          id: msg.messageID || msg.localMessageID || "m_" + (msg.timestamp || Date.now()) + "_" + Math.random(),
          from: msg.direction === 1 ? "right" : "left",
          text
        };
      },
      appendServerMessage(msg) {
        const item = this.normalizeMessage(msg);
        if (!item)
          return;
        if (this.messages.some((m) => m.id === item.id))
          return;
        this.messages.push(item);
        if (this.messages.length > 200)
          this.messages.splice(0, this.messages.length - 200);
        this.scrollToBottom();
      },
      scrollToBottom() {
        this.$nextTick(() => {
          uni.pageScrollTo({
            scrollTop: 999999,
            duration: 150
          });
        });
      },
      send() {
        const text = this.inputText.trim();
        if (!text || this.sending)
          return;
        this.inputText = "";
        const local = {
          id: "local_" + Date.now(),
          from: "right",
          text
        };
        this.messages.push(local);
        this.scrollToBottom();
        if (this.connection !== "connected") {
          uni.showToast({
            title: "本地模式：消息未发送到即构",
            icon: "none"
          });
          return;
        }
        this.sending = true;
        sendZimText(text, this.convID, ZIM_CONV.PEER).then(() => {
          local.pending = false;
        }).catch((err) => {
          local.failed = true;
          formatAppLog("warn", "at pages/live/chat.vue:257", "[zim] send failed", err);
          uni.showToast({
            title: "发送失败，请重试",
            icon: "none"
          });
        }).then(() => {
          this.sending = false;
        });
      },
      goBack() {
        const pages = getCurrentPages();
        if (pages && pages.length > 1) {
          uni.navigateBack({
            delta: 1
          });
        } else {
          uni.reLaunch({
            url: "/pages/live/live"
          });
        }
      },
      endChat() {
        uni.showModal({
          title: "结束对话",
          content: "结束后本次服务有效期内的沟通将结束，确定吗？",
          success: (res) => {
            if (res.confirm) {
              uni.reLaunch({
                url: "/pages/live/live"
              });
            }
          }
        });
      },
      onEmoji() {
        uni.showToast({
          title: "表情面板开发中",
          icon: "none"
        });
      }
    }
  };
  function _sfc_render$1(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "page" }, [
      vue.createElementVNode("view", { class: "status-bar" }),
      vue.createElementVNode("view", { class: "nav" }, [
        vue.createElementVNode("view", {
          class: "back",
          "hover-class": "back-hover",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
        }, [
          vue.createElementVNode("view", { class: "arrow" })
        ]),
        vue.createElementVNode("view", { class: "nav-mid" }, [
          vue.createElementVNode("view", { class: "online-row" }, [
            vue.createElementVNode(
              "view",
              {
                class: vue.normalizeClass(["online-dot", $options.statusClass])
              },
              null,
              2
              /* CLASS */
            ),
            vue.createElementVNode(
              "text",
              { class: "online-txt" },
              vue.toDisplayString($options.statusText),
              1
              /* TEXT */
            )
          ]),
          vue.createElementVNode(
            "text",
            { class: "duration" },
            "沟通时常 " + vue.toDisplayString($data.duration),
            1
            /* TEXT */
          )
        ]),
        vue.createElementVNode("text", {
          class: "end",
          "hover-class": "end-hover",
          onClick: _cache[1] || (_cache[1] = (...args) => $options.endChat && $options.endChat(...args))
        }, "结束对话")
      ]),
      vue.createElementVNode("view", { class: "tutor" }, [
        vue.createElementVNode("view", { class: "tutor-avatar" }, [
          vue.createElementVNode("image", {
            class: "tutor-img",
            src: _imports_0,
            mode: "aspectFill"
          }),
          vue.createElementVNode("view", { class: "tutor-dot" })
        ]),
        vue.createElementVNode("view", { class: "tutor-main" }, [
          vue.createElementVNode(
            "text",
            { class: "tutor-name" },
            vue.toDisplayString($data.peerName),
            1
            /* TEXT */
          ),
          vue.createElementVNode("text", { class: "tutor-role" }, "星座达人 | 解忧大师")
        ]),
        vue.createElementVNode("view", { class: "tutor-tags" }, [
          vue.createElementVNode("view", { class: "ttag" }, [
            vue.createElementVNode("text", { class: "ttag-k" }, "近期连麦"),
            vue.createElementVNode("text", { class: "ttag-v" }, "1301")
          ]),
          vue.createElementVNode("view", { class: "ttag" }, [
            vue.createElementVNode("text", { class: "ttag-k" }, "近期好评"),
            vue.createElementVNode("text", { class: "ttag-v" }, "100%")
          ]),
          vue.createElementVNode("view", { class: "ttag" }, [
            vue.createElementVNode("text", { class: "ttag-k" }, "入住平台"),
            vue.createElementVNode("text", { class: "ttag-v" }, "108天")
          ])
        ])
      ]),
      vue.createElementVNode("text", { class: "date" }, "2026-11-12 14:21"),
      $data.connection === "connected" && !$data.messages.length ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "chat-tip"
      }, " 已连接即构 IM，开始和导师对话吧 ")) : $data.connection === "local" ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 1,
        class: "chat-tip local"
      }, " 未获取到 ZIM Token，当前为本地模式；后端就绪后消息会自动实时同步 ")) : vue.createCommentVNode("v-if", true),
      vue.createElementVNode("view", { class: "msgs" }, [
        (vue.openBlock(true), vue.createElementBlock(
          vue.Fragment,
          null,
          vue.renderList($data.messages, (m, i) => {
            return vue.openBlock(), vue.createElementBlock(
              "view",
              {
                class: vue.normalizeClass(["msg", m.from]),
                key: m.id || i
              },
              [
                vue.createElementVNode(
                  "text",
                  {
                    class: vue.normalizeClass(["bubble", { pending: m.pending, failed: m.failed }])
                  },
                  vue.toDisplayString(m.text),
                  3
                  /* TEXT, CLASS */
                )
              ],
              2
              /* CLASS */
            );
          }),
          128
          /* KEYED_FRAGMENT */
        ))
      ]),
      vue.createElementVNode("view", { class: "input-bar" }, [
        vue.createElementVNode("view", { class: "voice-input" }, [
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "msg-input",
              "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => $data.inputText = $event),
              "confirm-type": "send",
              placeholder: "输入消息…",
              "placeholder-class": "msg-ph",
              onConfirm: _cache[3] || (_cache[3] = (...args) => $options.send && $options.send(...args))
            },
            null,
            544
            /* NEED_HYDRATION, NEED_PATCH */
          ), [
            [vue.vModelText, $data.inputText]
          ])
        ]),
        vue.createElementVNode("view", {
          class: "round",
          "hover-class": "round-hover",
          onClick: _cache[4] || (_cache[4] = (...args) => $options.onEmoji && $options.onEmoji(...args))
        }, [
          vue.createElementVNode("view", { class: "smile" })
        ]),
        vue.createElementVNode(
          "view",
          {
            class: vue.normalizeClass(["round send", { on: $data.inputText.trim() }]),
            "hover-class": "round-hover",
            onClick: _cache[5] || (_cache[5] = (...args) => $options.send && $options.send(...args))
          },
          [
            vue.createElementVNode("view", { class: "send-arrow" })
          ],
          2
          /* CLASS */
        )
      ])
    ]);
  }
  const PagesLiveChat = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["render", _sfc_render$1], ["__scopeId", "data-v-28036216"], ["__file", "D:/jqm-uni-app/jqm_app/pages/live/chat.vue"]]);
  const _imports_1 = "/static/live/live_rectangle_34627053.png";
  const _sfc_main$1 = {
    data() {
      return {
        muted: true,
        speaker: true,
        seconds: 32,
        duration: "00:32",
        timer: null
      };
    },
    onLoad() {
      this.timer = setInterval(() => {
        this.seconds += 1;
        const m = Math.floor(this.seconds / 60);
        const s = this.seconds % 60;
        this.duration = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
      }, 1e3);
    },
    onUnload() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    },
    methods: {
      goBack() {
        const pages = getCurrentPages();
        if (pages && pages.length > 1) {
          uni.navigateBack({
            delta: 1
          });
        } else {
          uni.reLaunch({
            url: "/pages/live/live"
          });
        }
      },
      toggleMute() {
        this.muted = !this.muted;
      },
      toggleSpeaker() {
        this.speaker = !this.speaker;
      },
      hangup() {
        uni.showModal({
          title: "结束通话",
          content: "确定要结束本次语音连线吗？",
          success: (res) => {
            if (res.confirm) {
              uni.reLaunch({
                url: "/pages/live/live"
              });
            }
          }
        });
      }
    }
  };
  function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "call" }, [
      vue.createElementVNode("view", { class: "bg" }, [
        vue.createElementVNode("image", {
          class: "bg-photo",
          src: _imports_0,
          mode: "aspectFill"
        }),
        vue.createElementVNode("view", { class: "bg-tint" })
      ]),
      vue.createElementVNode("view", { class: "status-bar" }),
      vue.createElementVNode("view", { class: "nav" }, [
        vue.createElementVNode("view", {
          class: "back",
          "hover-class": "back-hover",
          onClick: _cache[0] || (_cache[0] = (...args) => $options.goBack && $options.goBack(...args))
        }, [
          vue.createElementVNode("view", { class: "arrow" })
        ]),
        vue.createElementVNode("view", { class: "online" }, [
          vue.createElementVNode("view", { class: "online-dot" }),
          vue.createElementVNode("text", { class: "online-txt" }, "在线")
        ])
      ]),
      vue.createElementVNode("view", { class: "hero" }, [
        vue.createElementVNode("view", { class: "halo" }),
        vue.createElementVNode("view", { class: "halo inner" }),
        vue.createElementVNode("view", { class: "avatar-box" }, [
          vue.createElementVNode("image", {
            class: "avatar-img",
            src: _imports_0,
            mode: "aspectFill"
          })
        ]),
        vue.createElementVNode("image", {
          class: "avatar-frame",
          src: _imports_1,
          mode: "aspectFill"
        })
      ]),
      vue.createElementVNode("text", { class: "name" }, "偷听旋律"),
      vue.createElementVNode("text", { class: "role" }, "星座达人 | 解忧大师"),
      vue.createElementVNode("view", { class: "tags" }, [
        vue.createElementVNode("view", { class: "tag" }, [
          vue.createElementVNode("text", { class: "tag-k" }, "近期连麦"),
          vue.createElementVNode("text", { class: "tag-v" }, "1301")
        ]),
        vue.createElementVNode("view", { class: "tag" }, [
          vue.createElementVNode("text", { class: "tag-k" }, "近期好评"),
          vue.createElementVNode("text", { class: "tag-v" }, "100%")
        ]),
        vue.createElementVNode("view", { class: "tag" }, [
          vue.createElementVNode("text", { class: "tag-k" }, "入住平台"),
          vue.createElementVNode("text", { class: "tag-v" }, "108天")
        ])
      ]),
      vue.createElementVNode("view", { class: "timer" }, [
        vue.createElementVNode("view", { class: "timer-dot" }),
        vue.createElementVNode(
          "text",
          { class: "timer-txt" },
          "通话时长 " + vue.toDisplayString($data.duration),
          1
          /* TEXT */
        )
      ]),
      vue.createElementVNode("view", { class: "bottom" }, [
        vue.createElementVNode("view", { class: "controls" }, [
          vue.createElementVNode("view", {
            class: "ctrl",
            "hover-class": "ctrl-hover",
            onClick: _cache[1] || (_cache[1] = (...args) => $options.toggleMute && $options.toggleMute(...args))
          }, [
            vue.createElementVNode(
              "view",
              {
                class: vue.normalizeClass(["ic-mic", { muted: $data.muted }])
              },
              null,
              2
              /* CLASS */
            )
          ]),
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["ctrl", { off: !$data.speaker }]),
              "hover-class": "ctrl-hover",
              onClick: _cache[2] || (_cache[2] = (...args) => $options.toggleSpeaker && $options.toggleSpeaker(...args))
            },
            [
              vue.createElementVNode("view", { class: "ic-spk" }, [
                vue.createElementVNode("view", { class: "spk-wave" })
              ])
            ],
            2
            /* CLASS */
          )
        ]),
        vue.createElementVNode("view", {
          class: "hangup",
          "hover-class": "hangup-hover",
          onClick: _cache[3] || (_cache[3] = (...args) => $options.hangup && $options.hangup(...args))
        }, [
          vue.createElementVNode("view", { class: "ic-phone" }),
          vue.createElementVNode("text", { class: "hangup-txt" }, "结束通话")
        ])
      ]),
      vue.createElementVNode("view", { class: "home-bar" })
    ]);
  }
  const PagesLiveCall = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["render", _sfc_render], ["__scopeId", "data-v-a5642cf4"], ["__file", "D:/jqm-uni-app/jqm_app/pages/live/call.vue"]]);
  __definePage("pages/index/index", PagesIndexIndex);
  __definePage("pages/login/login", PagesLoginLogin);
  __definePage("pages/community/community", PagesCommunityCommunity);
  __definePage("pages/community/search", PagesCommunitySearch);
  __definePage("pages/community/publish", PagesCommunityPublish);
  __definePage("pages/community/video-detail", PagesCommunityVideoDetail);
  __definePage("pages/community/article-detail", PagesCommunityArticleDetail);
  __definePage("pages/community/ai-chat", PagesCommunityAiChat);
  __definePage("pages/community/ai-call", PagesCommunityAiCall);
  __definePage("pages/community/ai-profile", PagesCommunityAiProfile);
  __definePage("pages/my/my", PagesMyMy);
  __definePage("pages/my/profile", PagesMyProfile);
  __definePage("pages/my/settings", PagesMySettings);
  __definePage("pages/my/account-settings", PagesMyAccountSettings);
  __definePage("pages/my/vip", PagesMyVip);
  __definePage("pages/component/card-swiper", PagesComponentCardSwiper);
  __definePage("pages/component/below-menu", PagesComponentBelowMenu);
  __definePage("pages/component/top-nav", PagesComponentTopNav);
  __definePage("pages/web-human/web-human", PagesWebHumanWebHuman);
  __definePage("pages/component/card-swiper-new", PagesComponentCardSwiperNew);
  __definePage("pages/live/live", PagesLiveLive);
  __definePage("pages/live/room", PagesLiveRoom);
  __definePage("pages/live/ask", PagesLiveAsk);
  __definePage("pages/live/chat", PagesLiveChat);
  __definePage("pages/live/call", PagesLiveCall);
  const _sfc_main = {
    globalData: {
      // 当前底部 tab：0 首页 / 1 社区 / 3 商城 / 4 我的（2 为中间 LIVE 按钮，不作为 tab）
      activeTab: 0
    },
    onLaunch: function() {
    },
    onShow: function() {
      formatAppLog("log", "at App.vue:15", "App Show");
    },
    onHide: function() {
      formatAppLog("log", "at App.vue:18", "App Hide");
    }
  };
  const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__file", "D:/jqm-uni-app/jqm_app/App.vue"]]);
  if (typeof JSON !== "undefined" && typeof JSON.parseObject !== "function") {
    JSON.parseObject = function(value) {
      if (typeof value !== "string")
        return value;
      try {
        return JSON.parse(value);
      } catch (e) {
        return null;
      }
    };
  }
  function createApp() {
    const app = vue.createVueApp(App);
    app.use(createPinia());
    return {
      app,
      Pinia
    };
  }
  const { app: __app__, Vuex: __Vuex__, Pinia: __Pinia__ } = createApp();
  uni.Vuex = __Vuex__;
  uni.Pinia = __Pinia__;
  __app__.provide("__globalStyles", __uniConfig.styles);
  __app__._component.mpType = "app";
  __app__._component.render = () => {
  };
  __app__.mount("#app");
})(Vue);
